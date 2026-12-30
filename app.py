
import logging

import psycopg
from flask import Flask, jsonify, render_template, request

import config
from backend import ai_service, database


logging.basicConfig(level=logging.INFO)


def error(message, status):
    return jsonify(error=message), status


def create_app():
    app = Flask(__name__)

    app.config["MAX_CONTENT_LENGTH"] = 32 * 1024

    # Initialize PostgreSQL
    database.init_db()

    @app.get("/")
    def index():
        return render_template("index.html")

    @app.post("/api/chat")
    def chat():
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return error("Send a JSON object.", 400)

        query, sid, rid, kind = (
            data.get(k)
            for k in ("message", "session_id", "request_id", "input_type")
        )

        if not isinstance(query, str) or not query.strip():
            return error("Please enter a message.", 400)

        query = query.strip()

        if len(query) > config.MAX_QUERY_CHARS:
            return error("Your message is too long.", 400)

        if not all(
            isinstance(v, str) and 0 < len(v) <= 64
            for v in (sid, rid)
        ):
            return error("Missing session or request ID.", 400)

        if kind not in ("Text", "Voice"):
            return error("Input type must be Text or Voice.", 400)

        # Check whether this request was already processed
        try:
            saved = database.find(rid)

            if saved:
                saved_timestamp = saved["timestamp"]

                if hasattr(saved_timestamp, "isoformat"):
                    saved_timestamp = saved_timestamp.isoformat()

                return jsonify(
                    reply=saved["ai_response"],
                    timestamp=saved_timestamp,
                    logged=True
                )

            # Retrieve previous conversation messages
            past = database.history(
                sid,
                config.HISTORY_TURNS
            )

        except psycopg.Error:
            app.logger.exception("PostgreSQL read failed")

            return error(
                "The database is unavailable. Please try again.",
                503
            )

        # Generate AI response
        try:
            reply = ai_service.generate_reply(past, query)

        except ai_service.AIError as exc:
            logging.warning(
                "AI failure: %r",
                exc.__cause__ or exc
            )

            return error(str(exc), 502)

        except Exception:
            app.logger.exception("Unexpected AI service error")

            return error(
                "The AI service is temporarily unavailable.",
                502
            )

        # Save the interaction in PostgreSQL
        stamp = database.now()
        logged = True

        try:
            database.save(
                rid,
                sid,
                query,
                reply,
                stamp,
                kind
            )

        except psycopg.Error:
            app.logger.exception("PostgreSQL write failed")
            logged = False

        return jsonify(
            reply=reply,
            timestamp=stamp.isoformat(),
            logged=logged
        )

    @app.get("/api/logs")
    def logs():

        # Logs are accessible only from the local computer
        if request.remote_addr not in ("127.0.0.1", "::1"):
            return error(
                "Logs are only available locally.",
                403
            )

        try:
            records = database.recent()

            # Convert timestamps into JSON-compatible strings
            for record in records:
                timestamp = record.get("timestamp")

                if hasattr(timestamp, "isoformat"):
                    record["timestamp"] = timestamp.isoformat()

            return jsonify(records)

        except psycopg.Error:
            app.logger.exception("PostgreSQL log retrieval failed")

            return error(
                "Could not read logs.",
                503
            )

    return app


if __name__ == "__main__":
    app = create_app()

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
