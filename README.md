# Research Assistant

Citation-grounded research intelligence platform. Ask a research question, and the platform runs autonomous agents to search, rank, extract evidence, critique methodologies, and produce a structured research brief.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), Supabase auth, Tailwind CSS
- **Backend:** FastAPI, PostgreSQL (Supabase), Redis, Celery
- **AI:** Groq, Tavily search, HuggingFace embeddings, sentence-transformers
- **Infrastructure:** Docker, Vercel (frontend), Railway/Render/Fly.io (backend)

## Features

- Autonomous literature search and evidence extraction
- Citation-grounded research briefs with Markdown and TeX export
- Structured evidence panels and methodology comparison matrices
- Baseline critique and statistical validation
- Experiment planning with domain-specific templates
- Persistent research memory with tagged manual capture
- Research graph connecting questions, briefs, evidence, and plans
- Source library with PDF upload and ingestion
- Multi-user support with role-based access (admin/user)
- Email notifications for agent approvals and run completion

## Deployment

### Frontend (Vercel)

1. Push the repo to GitHub.
2. Import into Vercel — set **Root Directory** to `frontend/`.
3. Set environment variables in Vercel dashboard:
   - `BACKEND_URL` — URL of your deployed backend (e.g. `https://your-backend.com`)
   - `SUPABASE_URL` — Your Supabase project URL
   - `SUPABASE_ANON_KEY` — Your Supabase anon key
   - `NEXT_PUBLIC_ADMIN_EMAIL` — Admin email for role-based access
4. Deploy. The `next.config.mjs` rewrites proxy `/api/*` requests to `BACKEND_URL`.

### Backend (FastAPI)

Deploy the Python backend separately on Railway, Render, Fly.io, or any VPS:

```bash
pip install -e .
uvicorn ai_scientist.main:app --port 8000
```

Requires: PostgreSQL (Supabase), Redis (for Celery), and the env vars in `.env.production`.
