---
title: Research Assistant Backend
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
---

# Research Assistant

Citation-grounded research intelligence platform. Ask a research question, and the platform runs autonomous agents to search, rank, extract evidence, critique methodologies, and produce a structured research brief.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), Supabase auth, Tailwind CSS
- **Backend:** FastAPI, PostgreSQL (Supabase), Redis, Celery
- **AI:** Groq, Tavily search, HuggingFace embeddings, sentence-transformers
- **Infrastructure:** Vercel (frontend), Hugging Face Spaces (backend)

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

### Backend (Hugging Face Spaces)

1. Push the repo to GitHub.
2. Create a new **Docker Space** on Hugging Face.
3. Connect the GitHub repo — HF builds from the root `Dockerfile`.
4. Set environment variables in HF Spaces settings (from `.env.production`):
   - `AI_SCIENTIST_ENV=production`
   - `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_ANON_KEY`
   - `DATABASE_URL` — your Supabase PostgreSQL connection string
   - `AI_SCIENTIST_ADMIN_EMAIL`
   - Any AI provider keys (Groq, Tavily, etc.)

The backend listens on port `7860` (HF Spaces default) and serves the API at `/api/*`.

### Frontend (Vercel)

1. Import into Vercel — set **Root Directory** to `frontend/`.
2. Set environment variables:
   - `BACKEND_URL` — URL of the deployed HF Space backend (e.g. `https://your-space.hf.space`)
   - `SUPABASE_URL` — Your Supabase project URL
   - `SUPABASE_ANON_KEY` — Your Supabase anon key
   - `NEXT_PUBLIC_ADMIN_EMAIL` — Admin email for role-based access
3. Deploy. The `next.config.mjs` rewrites proxy `/api/*` requests to `BACKEND_URL`.
