import json
import uuid
from datetime import datetime, timezone
from database.mongodb import get_db
from services.openai_service import get_next_agent_response
from services.pdf_service import generate_pdf
from services.medical_context_service import process_attached_files


def _build_user_profile(user_doc: dict | None) -> dict | None:
    """Build user profile from user document for agent context. Returns None if no user."""
    if not user_doc:
        return None
    profile = {}
    if user_doc.get("name"):
        profile["name"] = user_doc["name"]
    if user_doc.get("date_of_birth"):
        profile["date_of_birth"] = user_doc["date_of_birth"]
    if user_doc.get("height"):
        profile["height"] = user_doc["height"]
    if user_doc.get("weight"):
        profile["weight"] = user_doc["weight"]
    if user_doc.get("gender"):
        profile["gender"] = user_doc["gender"]
    if user_doc.get("blood_type"):
        profile["blood_type"] = user_doc["blood_type"]
    if user_doc.get("allergies"):
        profile["allergies"] = user_doc["allergies"]
    if not profile:
        # Fallback for legacy users: use email prefix as name
        email = user_doc.get("email", "")
        if email and "@" in email:
            profile["name"] = email.split("@")[0]
    return profile if profile else None


async def start_session(user_id: str | None = None) -> dict:
    """Create a new triage session and return the first question."""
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

    # Prime the conversation: ask OpenAI for the opening question
    opening_response = await get_next_agent_response([], user_profile=user_profile)

    # Store session in MongoDB
    now = datetime.now(timezone.utc)
    session_doc = {
        "session_id": session_id,
        "user_id": user_id,
        "user_profile": user_profile,
        "messages": [
            {"role": "assistant", "content": json.dumps(opening_response)}
        ],
        "severity": None,
        "summary": None,
        "recommendation": None,
        "report_path": None,
        "medical_context": None,
        "created_at": now,
        "updated_at": now,
    }
    await db.sessions.insert_one(session_doc)

    return {
        "session_id": session_id,
        "question": opening_response.get("question", "Hello! How can I help you today?"),
        "options": opening_response.get("options", []),
        "stage": opening_response.get("stage", "intro"),
        "is_finished": False,
    }


async def process_answer(session_id: str, answer: str) -> dict:
    """Process patient's answer and return the next question or final assessment."""
    db = get_db()

    # Load session
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise ValueError(f"Session {session_id} not found")

    messages = session["messages"]

    # Append user answer
    messages.append({"role": "user", "content": answer})

    # Get agent's next response (include medical context and user profile if attached)
    medical_context = session.get("medical_context")
    user_profile = session.get("user_profile")
    agent_response = await get_next_agent_response(messages, medical_context=medical_context, user_profile=user_profile)

    # Append agent response to history
    messages.append({"role": "assistant", "content": json.dumps(agent_response)})

    is_finished = agent_response.get("is_finished", False)
    report_url = None

    if is_finished:
        severity = agent_response.get("severity", "MINOR")
        summary = agent_response.get("summary", "")
        recommendation = agent_response.get("recommendation", "")

        # Generate PDF
        pdf_path = generate_pdf(session_id, messages, severity, summary, recommendation)
        report_url = f"/api/chat/report/{session_id}"

        # Update session with final assessment
        await db.sessions.update_one(
            {"session_id": session_id},
            {"$set": {
                "messages": messages,
                "severity": severity,
                "summary": summary,
                "recommendation": recommendation,
                "report_path": pdf_path,
                "updated_at": datetime.now(timezone.utc),
            }},
        )
        return {
            "is_finished": True,
            "severity": severity,
            "summary": summary,
            "recommendation": recommendation,
            "report_url": report_url,
        }

    # Not finished — update messages and return next question
    await db.sessions.update_one(
        {"session_id": session_id},
        {"$set": {
            "messages": messages,
            "updated_at": datetime.now(timezone.utc),
        }},
    )

    return {
        "is_finished": False,
        "question": agent_response.get("question", ""),
        "options": agent_response.get("options", []),
        "stage": agent_response.get("stage", "symptom_collection"),
    }


async def attach_medical_context(session_id: str, medical_history: str | None, files: list) -> dict:
    """Attach medical history and/or documents to a triage session."""
    db = get_db()
    session = await db.sessions.find_one({"session_id": session_id})
    if not session:
        raise ValueError(f"Session {session_id} not found")

    text_part = (medical_history or "").strip()
    extracted = await process_attached_files(files or [], session_id)

    medical_context = None
    if text_part or extracted:
        medical_context = {
            "text": text_part,
            "extracted_from_files": extracted,
        }

    await db.sessions.update_one(
        {"session_id": session_id},
        {"$set": {
            "medical_context": medical_context,
            "updated_at": datetime.now(timezone.utc),
        }},
    )
    return {"message": "Medical context attached successfully."}
