from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="YAVOX API", version="0.1.0")

# Restrict this list to your deployed frontend origin before production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000", "http://127.0.0.1:8000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

@app.get("/health")
def health():
    return {"service": "YAVOX API", "status": "ok", "version": "0.1.0"}

@app.post("/api/chat")
def chat():
    # Deliberately not wired to an AI provider in Release 0.1.
    # Add server-side authentication, input validation, provider calls,
    # rate limiting and safe error handling before enabling this endpoint.
    return {
        "status": "not_configured",
        "message": "Connect an AI provider on the backend to enable chat."
    }
