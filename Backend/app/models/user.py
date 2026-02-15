from sqlalchemy import Column, String, DateTime, func
from sqlalchemy.orm import relationship
from uuid import uuid4
from app.database import Base

def gen_uuid():
    return str(uuid4())

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
