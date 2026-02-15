from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text, func
from app.database import Base
from uuid import uuid4

def gen_uuid():
    from uuid import uuid4
    return str(uuid4())

class InterviewSession(Base):
    __tablename__ = "interview_sessions"
    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    company_id = Column(String, nullable=True)
    position = Column(String, nullable=True)
    status = Column(String, default="in_progress")
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

class InterviewResult(Base):
    __tablename__ = "interview_results"
    id = Column(String, primary_key=True, default=gen_uuid)
    session_id = Column(String, ForeignKey("interview_sessions.id"), nullable=False)
    overall_score = Column(Integer, nullable=True)
    technical_score = Column(Integer, nullable=True)
    communication_score = Column(Integer, nullable=True)
    problem_solving_score = Column(Integer, nullable=True)
    feedback_text = Column(Text, nullable=True)
    recommendations = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
