import json
import uuid
from datetime import datetime, timezone
from database.mongodb import get_db
from services.openai_service import get_agent_response_with_prompt
from services.pdf_service import generate_routine_pdf
from services.medical_context_service import process_attached_files
from agent.routine_prompts import ROUTINE_SYSTEM_PROMPT


def _build_user_profile(user_doc: dict | None) -> dict | None:
    """Build user profile from user document for agent context."""
    if not user_doc:
        return None
    profile = {}
    for key in ("name", "date_of_birth", "height", "weight", "gender", "blood_type", "allergies"):
        if user_doc.get(key):
            profile[key] = user_doc[key]
    if not profile and user_doc.get("email"):
        profile["name"] = user_doc["email"].split("@")[0]
    return profile if profile else None


async def start_routine_session(user_id: str | None = None) -> dict:
    session_id = str(uuid.uuid4())
    db = get_db()
    user_profile = None
    if user_id:
        from bson import ObjectId
        try:
            user_doc = await db.users.find_one({"_id": ObjectId(user_id)})
            user_profile = _build_user_profile(user_doc)
        except Exception:
            pass

    opening_response = await get_agent_response_with_prompt(
        ROUTINE_SYSTEM_PROMPT, [], user_profile=user_profile
    )

    now = datetime.now(timezone.utc)
    session_doc = {
        "session_id": session_id,
        "user_id": user_id,
        "user_profile": user_profile,
        "type": "routine",
        "messages": [{"role": "assistant", "content": json.dumps(opening_response)}],
        "wellness_score": None,
        "status": None,
        "highlights": [],
        "tips": [],
        "triage_suggested": False,
        "report_path": None,
        "medical_context": None,
        "created_at": now,
        "updated_at": now,
    }
    await db.routine_sessions.insert_one(session_doc)

    return {
        "session_id": session_id,
        "question": opening_response.get("question", "Hello! Ready for your daily check-in?"),
        "options": opening_response.get("options", []),
        "stage": opening_response.get("stage", "checkin"),
        "is_finished": False,
    }


async def process_routine_answer(session_id: str, answer: str) -> dict:
    db = get_db()
    session = await db.routine_sessions.find_one({"session_id": session_id})
    if not session:
        raise ValueError(f"Routine session {session_id} not found")

    messages = session["messages"]
    messages.append({"role": "user", "content": answer})

    medical_context = session.get("medical_context")
    user_profile = session.get("user_profile")
    agent_response = await get_agent_response_with_prompt(
        ROUTINE_SYSTEM_PROMPT, messages, medical_context, user_profile
    )
    messages.append({"role": "assistant", "content": json.dumps(agent_response)})

    is_finished = agent_response.get("is_finished", False)

    if is_finished:
        wellness_score = agent_response.get("wellness_score", 50)
        status = agent_response.get("status", "FAIR")
        highlights = agent_response.get("highlights", [])
        tips = agent_response.get("tips", [])
        triage_suggested = agent_response.get("triage_suggested", False)

        pdf_path = generate_routine_pdf(
            session_id, messages, wellness_score, status, highlights, tips, triage_suggested
        )

        await db.routine_sessions.update_one(
            {"session_id": session_id},
            {"$set": {
                "messages": messages,
                "wellness_score": wellness_score,
                "status": status,
                "highlights": highlights,
                "tips": tips,
                "triage_suggested": triage_suggested,
                "report_path": pdf_path,
                "updated_at": datetime.now(timezone.utc),
            }},
        )
        return {
            "is_finished": True,
            "wellness_score": wellness_score,
            "status": status,
            "highlights": highlights,
            "tips": tips,
            "triage_suggested": triage_suggested,
            "report_url": f"/api/routine/report/{session_id}",
        }

    await db.routine_sessions.update_one(
        {"session_id": session_id},
        {"$set": {"messages": messages, "updated_at": datetime.now(timezone.utc)}},
    )
    return {
        "is_finished": False,
        "question": agent_response.get("question", ""),
        "options": agent_response.get("options", []),
        "stage": agent_response.get("stage", "checkin"),
    }


async def attach_routine_context(session_id: str, medical_history: str | None, files: list) -> dict:
    """Attach medical history and/or documents to a routine session."""
    db = get_db()
    session = await db.routine_sessions.find_one({"session_id": session_id})
    if not session:
        raise ValueError(f"Routine session {session_id} not found")

    text_part = (medical_history or "").strip()
    extracted = await process_attached_files(files or [], session_id)

    medical_context = None
    if text_part or extracted:
        medical_context = {
            "text": text_part,
            "extracted_from_files": extracted,
        }

    await db.routine_sessions.update_one(
        {"session_id": session_id},
        {"$set": {
            "medical_context": medical_context,
            "updated_at": datetime.now(timezone.utc),
        }},
    )
    return {"message": "Medical context attached successfully."}
