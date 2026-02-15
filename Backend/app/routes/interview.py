from fastapi import APIRouter, HTTPException
from app.schemas.interview import (
    StartInterviewRequest, StartInterviewResponse,
    ChatRequest, ChatResponse,
    EndInterviewRequest, EndInterviewResponse
)
from app.services import ai_service
from app.supabase_client import supabase
import uuid

router = APIRouter(prefix="/interview", tags=["interview"])

# NOTE: For simplicity we accept a user_id in payload for now (in prod use JWT)

# @router.post("/start", response_model=StartInterviewResponse)
# async def start_interview(payload: StartInterviewRequest):
#     user_id = payload.user_id

#     # Validate or fallback
#     resp = supabase.table("users").select("id").limit(1).execute()
#     if not user_id or not any(u["id"] == user_id for u in resp.data):
#         user_id = resp.data[0]["id"]  

#     new_id = str(uuid.uuid4())
#     data = {
#         "id": new_id,
#         "user_id": user_id,
#         "company_id": payload.company_id,
#         "position": payload.position,
#         "status": "in_progress"
#     }

#     resp = supabase.table("users").select("id").limit(1).execute()

#     if not resp.data:   
#         raise HTTPException(status_code=400, detail="user_id not provided and no demo user found.")


#     return StartInterviewResponse(session_id=new_id)

@router.post("/start", response_model=StartInterviewResponse)
async def start_interview(payload: StartInterviewRequest):
    user_id = payload.user_id

    # Validate user or fallback
    resp = supabase.table("users").select("id").limit(1).execute()
    if not user_id or not any(u["id"] == user_id for u in resp.data):
        user_id = resp.data[0]["id"]  # fallback to demo user

    new_id = str(uuid.uuid4())
    data = {
        "id": new_id,
        "user_id": user_id,
        "company_id": payload.company_id,
        "position": payload.position,
        "status": "in_progress"
    }

    # ✅ Insert session into DB
    supabase.table("interview_sessions").insert(data).execute()

    return StartInterviewResponse(session_id=new_id)



# Chat endpoint -> call AI
@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    # If user message is empty -> always start interview
    if not req.message.strip():
        first_q = "Tell me about yourself."
        return ChatResponse(message=first_q)

    # Otherwise, continue interview flow with AI
    system_prompt = """
    You are Sarah, a professional interviewer.
    Rules:
    - Ask ONE question at a time.
    - If the user mentioned skills (React, Java, Python, leadership, etc.), ask a follow-up on that.
    - Keep responses short and professional.
    """

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": req.message}
    ]

    ai_text = await ai_service.chat_with_ai(messages)
    return ChatResponse(message=ai_text)



# End interview -> create result and mark session completed
@router.put("/end", response_model=EndInterviewResponse)
async def end_interview(req: EndInterviewRequest):
    # update session status
    supabase.table("interview_sessions").update({"status": "completed"}).eq("id", req.session_id).execute()

    # create result
    new_id = str(uuid.uuid4())
    result_data = {
        "id": new_id,
        "session_id": req.session_id,
        "overall_score": req.overall_score,
        "technical_score": req.technical_score,
        "communication_score": req.communication_score,
        "problem_solving_score": req.problem_solving_score,
        "feedback_text": req.feedback,
        "recommendations": req.recommendations
    }

    resp = supabase.table("interview_results").insert(result_data).execute()
    if resp.error:
        raise HTTPException(status_code=500, detail=str(resp.error))

    return EndInterviewResponse(result_id=new_id)

