FROM python:3.11-slim

WORKDIR /app

ENV PYTHONPATH=/app/src
ENV AI_SCIENTIST_DISABLE_AUTH=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY pyproject.toml README.md /app/
COPY migrations /app/migrations
COPY alembic.ini /app/alembic.ini
COPY src /app/src
COPY templates /app/templates
RUN pip3 install --no-cache-dir -e . && pip3 install --no-cache-dir cryptography

EXPOSE 7860

CMD python3 -m uvicorn ai_scientist.main:app --host 0.0.0.0 --port 7860
