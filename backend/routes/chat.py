import os
from typing import List
from fastapi import APIRouter, HTTPException, Depends, Form, File, UploadFile
from fastapi.responses import FileResponse
from anthropic import RateLimitError, AuthenticationError, APIConnectionError
from models.session_model import AnswerRequest, AgentResponse
from agent.triage_agent import start_session, process_answer, attach_medical_context
from database.mongodb import get_db
from dependencies import get_optional_user, get_current_user

router = APIRouter(prefix="/api/chat", tags=["chat"])

REPORTS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "reports")


def _handle_openai_error(e: Exception):
    if isinstance(e, RateLimitError):
        raise HTTPException(
            status_code=402,
            detail="Claude API quota exceeded. Please check your credits at console.anthropic.com.",
        )
    if isinstance(e, AuthenticationError):
        raise HTTPException(
            status_code=401,
            detail="Invalid Anthropic API key. Update ANTHROPIC_API_KEY in backend/.env.",
        )
    if isinstance(e, APIConnectionError):
        raise HTTPException(
            status_code=503,
            detail="Cannot reach Claude API. Check your internet connection.",
        )
    raise HTTPException(status_code=500, detail=str(e))


@router.post("/start", response_model=AgentResponse)
async def start_triage(user=Depends(get_optional_user)):
    """Start a new triage session. Optionally pass Authorization header to link session to user."""
    try:
        user_id = user["user_id"] if user else None
        result = await start_session(user_id=user_id)
        return AgentResponse(**result)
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
    """Attach medical history and/or documents to a triage session."""
    try:
        await attach_medical_context(session_id, medical_history or None, files or [])
        return {"message": "Medical context attached successfully."}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/answer", response_model=AgentResponse)
async def answer_question(body: AnswerRequest):
    """Send patient's answer and get the next question or final assessment."""
    try:
        result = await process_answer(body.session_id, body.answer)
        return AgentResponse(**result)
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        _handle_openai_error(e)


@router.get("/sessions")
async def list_triage_sessions(user=Depends(get_current_user)):
    """List triage sessions for the authenticated user. Requires Authorization header."""
    db = get_db()
    cursor = db.sessions.find(
        {"user_id": user["user_id"]},
        {"session_id": 1, "severity": 1, "created_at": 1, "summary": 1, "_id": 0},
    ).sort("created_at", -1).limit(50)
    sessions = await cursor.to_list(length=50)
    for s in sessions:
        s["created_at"] = s["created_at"].isoformat() if s.get("created_at") else None
    return {"sessions": sessions}


@router.get("/report/{session_id}")
async def download_report(session_id: str):
    """Download the generated PDF report for a session."""
    pdf_path = os.path.join(REPORTS_DIR, f"{session_id}.pdf")
    if not os.path.exists(pdf_path):
        raise HTTPException(status_code=404, detail="Report not found. Complete the triage session first.")
    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        filename=f"MediAssist_Report_{session_id[:8]}.pdf",
    )
