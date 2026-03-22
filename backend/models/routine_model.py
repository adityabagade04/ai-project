from pydantic import BaseModel
from typing import Optional, List


class RoutineAnswerRequest(BaseModel):
    session_id: str
    answer: str


class RoutineAgentResponse(BaseModel):
    session_id: Optional[str] = None
    question: Optional[str] = None
    options: List[str] = []
    stage: Optional[str] = None
    is_finished: bool = False
    wellness_score: Optional[int] = None
    status: Optional[str] = None
    highlights: List[str] = []
    tips: List[str] = []
    triage_suggested: bool = False
    report_url: Optional[str] = None
