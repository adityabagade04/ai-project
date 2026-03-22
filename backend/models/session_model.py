from pydantic import BaseModel
from typing import Optional, List


class AttachContextRequest(BaseModel):
    """Used for JSON body; multipart uses Form instead."""
    session_id: str
    medical_history: Optional[str] = None


class AnswerRequest(BaseModel):
    session_id: str
    answer: str


class AgentResponse(BaseModel):
    session_id: Optional[str] = None
    question: Optional[str] = None
    options: List[str] = []
    stage: Optional[str] = None
    is_finished: bool = False
    severity: Optional[str] = None
    summary: Optional[str] = None
    recommendation: Optional[str] = None
    report_url: Optional[str] = None
