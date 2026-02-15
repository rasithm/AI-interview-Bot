import os
import httpx
from dotenv import load_dotenv

# Load .env
load_dotenv()

API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("OPENAI_MODEL", "openai/gpt-3.5-turbo")
BASE_URL = os.getenv("OPENAI_BASE_URL", "https://openrouter.ai/api/v1")

if not API_KEY:
    raise ValueError("❌ No API key found in .env")

url = f"{BASE_URL}/chat/completions"
headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json",
    "HTTP-Referer": "http://localhost:8000",  # required by OpenRouter
    "X-Title": "Intervue-AI Test",            # your app name
}
payload = {
    "model": MODEL,
    "messages": [
        {"role": "system", "content": "You are an AI interviewer. Keep answers short and professional."},
        {"role": "user", "content": "Say hello."}
    ],
}

try:
    r = httpx.post(url, headers=headers, json=payload, timeout=30.0)
    r.raise_for_status()
    data = r.json()
    print("✅ Response:\n", data["choices"][0]["message"]["content"])
except Exception as e:
    print("❌ Request failed:", e)
    if hasattr(e, "response"):
        print("Error body:", e.response.text)

