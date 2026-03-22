import os
from typing import List
from fastapi import APIRouter, HTTPException, Depends, Form, File, UploadFile
from fastapi.responses import FileResponse
from anthropic import RateLimitError, AuthenticationError, APIConnectionError
from models.routine_model import RoutineAnswerRequest, RoutineAgentResponse
from agent.routine_agent import start_routine_session, process_routine_answer, attach_routine_context
from database.mongodb import get_db
from dependencies import get_optional_user, get_current_user

router = APIRouter(prefix="/api/routine", tags=["routine"])

REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports")


def _handle_openai_error(e: Exception):
    if isinstance(e, RateLimitError):
        raise HTTPException(status_code=402, detail="Claude API quota exceeded. Check console.anthropic.com.")
    if isinstance(e, AuthenticationError):
        raise HTTPException(status_code=401, detail="Invalid Anthropic API key. Update ANTHROPIC_API_KEY in backend/.env.")
    if isinstance(e, APIConnectionError):
        raise HTTPException(status_code=503, detail="Cannot reach Claude API. Check your connection.")
    raise HTTPException(status_code=500, detail=str(e))


@router.post("/start", response_model=RoutineAgentResponse)
async def start_routine(user=Depends(get_optional_user)):
    """Start a new routine session. Optionally pass Authorization header to link session to user."""
    try:
        user_id = user["user_id"] if user else None
        result = await start_routine_session(user_id=user_id)
        return RoutineAgentResponse(**result)
    except HTTPException:
        raise
    except Exception as e:
        _handle_openai_error(e)


@router.post("/attach-context")
async def attach_context(
    session_id: str = Form(...),
    medical_history: str = Form(None),
    files: List[UploadFile] = File(None),
):
    """Attach medical history and/or documents to a routine session."""
    try:
        await attach_routine_context(session_id, medical_history or None, files or [])
        return {"message": "Medical context attached successfully."}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/answer", response_model=RoutineAgentResponse)
async def answer_routine(body: RoutineAnswerRequest):
    try:
        result = await process_routine_answer(body.session_id, body.answer)
        return RoutineAgentResponse(**result)
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        _handle_openai_error(e)


@router.get("/sessions")
async def list_routine_sessions(user=Depends(get_current_user)):
    """List routine sessions for the authenticated user. Requires Authorization header."""
    db = get_db()
    cursor = db.routine_sessions.find(
        {"user_id": user["user_id"]},
        {"session_id": 1, "wellness_score": 1, "status": 1, "created_at": 1, "_id": 0},
    ).sort("created_at", -1).limit(50)
    sessions = await cursor.to_list(length=50)
    for s in sessions:
        s["created_at"] = s["created_at"].isoformat() if s.get("created_at") else None
    return {"sessions": sessions}


@router.get("/report/{session_id}")
async def download_routine_report(session_id: str):
    pdf_path = os.path.join(REPORTS_DIR, f"routine_{session_id}.pdf")
    if not os.path.exists(pdf_path):
        raise HTTPException(status_code=404, detail="Routine report not generated yet.")
    return FileResponse(path=pdf_path, media_type="application/pdf",
                        filename=f"RoutineCheck_Report_{session_id[:8]}.pdf")
