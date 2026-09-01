FROM python:3.11-slim

WORKDIR /app
ENV PYTHONPATH=/app/src
ENV HF_BUILD=1

# Node 20 for frontend build + runtime deps
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl ca-certificates gnupg \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/*

COPY pyproject.toml README.md /app/
COPY migrations /app/migrations
COPY alembic.ini /app/alembic.ini
COPY src /app/src
COPY templates /app/templates
RUN pip install --no-cache-dir -e . && pip install --no-cache-dir cryptography

# Frontend — ponytail: single-container HF build, static export to frontend/out
COPY frontend/package.json frontend/package-lock.json /app/frontend/
RUN cd /app/frontend && npm ci
COPY frontend /app/frontend
RUN cd /app/frontend && HF_BUILD=1 npm run build

# HF Spaces expects 7860
EXPOSE 7860

# Run migrations then serve (frontend/out is mounted by FastAPI at /)
CMD sh -c "python -m alembic upgrade head || true; python -m uvicorn ai_scientist.main:app --host 0.0.0.0 --port 7860"
