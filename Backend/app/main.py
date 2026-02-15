from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from app.config import settings
from app.supabase_client import supabase  # new client
from app.routes import interview

app = FastAPI(title="Intervue AI - Backend")

# CORS configuration - place this BEFORE including routers
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    # allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


# Include routers AFTER middleware
app.include_router(interview.router)

# On startup: just test Supabase connectivity
# @app.on_event("startup")
# async def on_startup():
#     try:
#         response = supabase.table("users").select("*").limit(1).execute()
#         print("✅ Connected to Supabase! Sample query:", response.data)
#     except Exception as e:
#         print("❌ Supabase connection failed:", str(e))

# @app.get("/")
# def root():
#     return {"ok": True, "message": "Intervue AI backend running with Supabase"}
@app.on_event("startup")
async def on_startup():
    try:
        # Test Supabase connectivity and ensure demo user exists
        response = supabase.table("users").select("*").limit(1).execute()
        print("✅ Connected to Supabase! Sample query:", response.data)
        
        # Create demo user if it doesn't exist
        if not response.data:
            demo_user_data = {
                "id": "6094f416-c116-4de4-9522-a2437fdbadd3",  # Fixed UUID
                "email": "demo@example.com",
                "hashed_password": "demo",
                "role": "candidate"
            }
            supabase.table("users").insert(demo_user_data).execute()
            print("✅ Created demo user")
            
    except Exception as e:
        print("❌ Supabase connection failed:", str(e))

@app.get("/")
def root():
    return {"ok": True, "message": "Intervue AI backend running with Supabase"}
