import os
import httpx

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="YAVOX API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://kosuariyaswanth1903-hub.github.io",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_URL = (
    f"https://generativelanguage.googleapis.com/v1beta/"
    f"models/{GEMINI_MODEL}:generateContent"
)


class Message(BaseModel):
    role: str
    content: str = Field(min_length=1, max_length=10000)


class ChatRequest(BaseModel):
    messages: list[Message] = Field(min_length=1, max_length=20)


@app.get("/health")
def health():
    return {
        "service": "YAVOX API",
        "status": "ok",
        "version": "0.2.0",
    }


@app.post("/api/chat")
async def chat(request: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured on the server.",
        )

    contents = []

    for message in request.messages:
        role = "model" if message.role == "assistant" else "user"

        if role == "user" or role == "model":
            contents.append({
                "role": role,
                "parts": [{"text": message.content}],
            })

    if not contents or contents[-1]["role"] != "user":
        raise HTTPException(
            status_code=400,
            detail="A user message is required.",
        )

    payload = {
        "contents": contents,
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 2048,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                GEMINI_URL,
                headers={
                    "x-goog-api-key": api_key,
                    "Content-Type": "application/json",
                },
                json=payload,
            )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail=f"Gemini returned an error (HTTP {response.status_code}). Check the Render logs.",
            )

        data = response.json()
        parts = data["candidates"][0]["content"]["parts"]
        answer = "".join(
            part.get("text", "") for part in parts
        ).strip()

        if not answer:
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty response. Try again.",
            )

        return {"reply": answer}

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Gemini took too long to respond. Please try again.",
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to Gemini. Please try again.",
        )




