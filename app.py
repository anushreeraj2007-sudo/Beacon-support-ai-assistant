
import logging
from contextlib import asynccontextmanager
from pathlib import Path

import psycopg
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.concurrency import run_in_threadpool

import config
from backend import ai_service, database


# --------------------------------------------------
# Logging and configuration
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).resolve().parent
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"

templates = Jinja2Templates(directory=str(TEMPLATES_DIR))


# --------------------------------------------------
# Application lifecycle
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    await run_in_threadpool(database.init_db)

    logger.info("Beacon Support database initialized.")

    yield

    logger.info("Beacon Support application stopped.")


# --------------------------------------------------
# Application factory
# --------------------------------------------------

def create_app():

    app = FastAPI(
        title="Beacon Support API",
        description="AI-powered customer support assistant",
        version="1.0.0",
        lifespan=lifespan,
    )

    if STATIC_DIR.exists():
        app.mount(
            "/static",
            StaticFiles(directory=str(STATIC_DIR)),
            name="static",
        )

    # --------------------------------------------------
    # Error response helper
    # --------------------------------------------------

    def error(message, status):
        return JSONResponse(
            content={"error": message},
            status_code=status,
        )

    # --------------------------------------------------
    # GET /
    # --------------------------------------------------

    @app.get("/", response_class=HTMLResponse)
    async def index(request: Request):

        return templates.TemplateResponse(
            request=request,
            name="index.html",
            context={},
        )

    # --------------------------------------------------
    # POST /api/chat
    # AI chatbot
    # --------------------------------------------------

    def process_chat(data):

        if not isinstance(data, dict):
            return error("Send a JSON object.", 400)

        query, sid, rid, kind = (
            data.get(key)
            for key in (
                "message",
                "session_id",
                "request_id",
                "input_type",
            )
        )

        if not isinstance(query, str) or not query.strip():
            return error("Please enter a message.", 400)

        query = query.strip()

        if len(query) > config.MAX_QUERY_CHARS:
            return error("Your message is too long.", 400)

        if not all(
            isinstance(value, str) and 0 < len(value) <= 64
            for value in (sid, rid)
        ):
            return error("Missing session or request ID.", 400)

        if kind not in ("Text", "Voice"):
            return error("Input type must be Text or Voice.", 400)

        try:
            saved = database.find(rid)

            if saved:
                saved_timestamp = saved["timestamp"]

                if hasattr(saved_timestamp, "isoformat"):
                    saved_timestamp = saved_timestamp.isoformat()

                return JSONResponse(
                    content={
                        "reply": saved["ai_response"],
                        "timestamp": saved_timestamp,
                        "logged": True,
                    }
                )

            past = database.history(
                sid,
                config.HISTORY_TURNS,
            )

        except psycopg.Error:
            logger.exception("PostgreSQL read failed")

            return error(
                "The database is unavailable. Please try again.",
                503,
            )

        try:
            # Existing AI model remains unchanged.
            reply = ai_service.generate_reply(past, query)

        except ai_service.AIError as exc:
            logger.warning(
                "AI failure: %r",
                exc.__cause__ or exc,
            )

            return error(str(exc), 502)

        except Exception:
            logger.exception("Unexpected AI service error")

            return error(
                "The AI service is temporarily unavailable.",
                502,
            )

        stamp = database.now()
        logged = True

        try:
            database.save(
                rid,
                sid,
                query,
                reply,
                stamp,
                kind,
            )

        except psycopg.Error:
            logger.exception("PostgreSQL write failed")
            logged = False

        return JSONResponse(
            content={
                "reply": reply,
                "timestamp": stamp.isoformat(),
                "logged": logged,
            }
        )

    @app.post("/api/chat")
    async def chat(request: Request):

        content_length = request.headers.get("content-length")

        if content_length:
            try:
                if int(content_length) > 32 * 1024:
                    return error("Request is too large.", 413)

            except ValueError:
                return error("Invalid content length.", 400)

        try:
            data = await request.json()

        except Exception:
            return error("Send a JSON object.", 400)

        return await run_in_threadpool(process_chat, data)

    # --------------------------------------------------
    # GET /api/logs
    # Local-only interaction logs
    # --------------------------------------------------

    def get_logs():

        try:
            records = database.recent()

            for record in records:
                timestamp = record.get("timestamp")

                if hasattr(timestamp, "isoformat"):
                    record["timestamp"] = timestamp.isoformat()

            return JSONResponse(content=records)

        except psycopg.Error:
            logger.exception("PostgreSQL log retrieval failed")

            return error(
                "Could not read logs.",
                503,
            )

    @app.get("/api/logs")
    async def logs(request: Request):

        client_host = (
            request.client.host
            if request.client is not None
            else None
        )

        if client_host not in (
            "127.0.0.1",
            "::1",
            "localhost",
        ):
            return error(
                "Logs are only available locally.",
                403,
            )

        return await run_in_threadpool(get_logs)

    return app


# --------------------------------------------------
# ASGI application entry point
# --------------------------------------------------

app = create_app()


# --------------------------------------------------
# Local development
# --------------------------------------------------

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "app:app",
        host="127.0.0.1",
        port=5000,
        reload=True,
    )
