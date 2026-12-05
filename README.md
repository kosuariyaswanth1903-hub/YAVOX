# YAVOX

**A focused AI workspace for thinking, learning and building.**

YAVOX is a clean, responsive web application foundation with an editorial dark interface. The first release focuses on the workspace experience and a clear project structure.

## What's included

- Responsive YAVOX workspace interface
- AI Workspace screen with prompt composer and suggested starting points
- Knowledge Library with session-only note creation and search
- Study Studio entry points for revision, flashcards and knowledge checks
- Workspace settings preview
- Lightweight FastAPI backend scaffold
- RAG / Amazon Bedrock integration notes

## Important status

This is **Release 0.1 — interface foundation**. The frontend is usable as a static site, but live AI generation, user accounts, cloud file storage, persistent notes, and Bedrock retrieval are **not connected yet**. The chat area clearly labels its preview response. Do not present this release as a fully functioning AI assistant.

## Run the website

Open `index.html` in a browser, or use a local static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Backend scaffold

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend health endpoint: `http://127.0.0.1:8000/health`

## Deployment

The static frontend can be published with GitHub Pages from the repository root. The Python backend cannot run on GitHub Pages; deploy it separately to a suitable hosting service when backend features are implemented.

## Project structure

```text
YAVOX/
├── index.html
├── assets/
│   ├── css/styles.css
│   └── js/app.js
├── backend/
│   ├── app/main.py
│   ├── requirements.txt
│   └── .env.example
├── rag/
│   └── README.md
├── tests/
│   └── README.md
├── .gitignore
└── README.md
```

## Brand direction

Matte charcoal, warm ivory and restrained silver/champagne accents. Typography uses Manrope and DM Sans with a serif italic accent. The interface deliberately avoids neon glow, excessive gradients and decorative dashboards.
