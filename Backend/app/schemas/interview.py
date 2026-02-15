from pydantic import BaseModel
from typing import Optional

class StartInterviewRequest(BaseModel):
    user_id: Optional[str] = None   # <- ADDED
    company_id: Optional[str] = None
    position: Optional[str] = "Software Engineer"

class StartInterviewResponse(BaseModel):
    session_id: str

class ChatRequest(BaseModel):
    session_id: str
    message: str

class ChatResponse(BaseModel):
    message: str

class EndInterviewRequest(BaseModel):
    session_id: str
    overall_score: Optional[int] = None
    technical_score: Optional[int] = None
    communication_score: Optional[int] = None
    problem_solving_score: Optional[int] = None
    feedback: Optional[str] = None
    recommendations: Optional[str] = None

class EndInterviewResponse(BaseModel):
    result_id: str
