# Backend (FastAPI) for Intervue AI

Quick start:

1. Create venv:
   python -m venv venv
   source venv/bin/activate   # windows: venv\Scripts\activate

2. Install:
   pip install -r requirements.txt

3. Copy .env.example -> .env and set values (DATABASE_URL, OPENAI_API_KEY, SECRET_KEY).

4. Run:
   uvicorn app.main:app --reload --port 8000

Endpoints:
- GET  /                 -> health
- POST /interview/start  -> start interview
- POST /interview/chat   -> send chat message to AI
- PUT  /interview/end    -> complete session and store result
