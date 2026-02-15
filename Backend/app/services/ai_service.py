
import httpx
from typing import List, Dict
from app.config import settings

OPENAI_URL = f"{getattr(settings, 'OPENAI_BASE_URL', 'https://openrouter.ai/api/v1')}/chat/completions"

async def chat_with_ai(
    messages: List[Dict[str, str]],
    max_tokens: int = 200,
    temperature: float = 0.7
) -> str:
    headers = {
        "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:8000",   # ✅ required by OpenRouter
        "X-Title": "Intervue-AI",                  # ✅ your app name
    }
    payload = {
        "model": settings.OPENAI_MODEL or "openai/gpt-3.5-turbo",
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": temperature,
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            r = await client.post(OPENAI_URL, headers=headers, json=payload)
            r.raise_for_status()
            j = r.json()
            choices = j.get("choices") or []
            if not choices:
                return "⚠️ Sorry, I couldn't generate a response."
            return choices[0]["message"]["content"]

    except httpx.HTTPStatusError as e:
        return f"❌ OpenRouter error {e.response.status_code}: {e.response.text}"
    except Exception as e:
        return f"⚠️ Unexpected error: {str(e)}"
