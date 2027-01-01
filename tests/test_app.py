
from datetime import datetime, timezone

import psycopg
import pytest
from fastapi.testclient import TestClient

import config
from app import create_app
from backend import ai_service, database


# --------------------------------------------------
# Test client fixture
# --------------------------------------------------

@pytest.fixture
def client(monkeypatch):

    saved_records = {}

    # Mock database initialization.
    monkeypatch.setattr(
        database,
        "init_db",
        lambda: None,
    )

    # Mock database lookup.
    def fake_find(request_id):
        return saved_records.get(request_id)

    # Mock conversation history.
    def fake_history(session_id, turns):
        records = [
            record
            for record in saved_records.values()
            if record["session_id"] == session_id
        ]

        return records[-turns:] if turns else []

    # Mock database save.
    def fake_save(
        request_id,
        session_id,
        query,
        reply,
        timestamp,
        input_type,
    ):
        saved_records[request_id] = {
            "request_id": request_id,
            "session_id": session_id,
            "user_message": query,
            "ai_response": reply,
            "timestamp": timestamp,
            "input_type": input_type,
        }

    # Mock recent interaction logs.
    def fake_recent():
        return list(reversed(list(saved_records.values())))

    monkeypatch.setattr(database, "find", fake_find)
    monkeypatch.setattr(database, "history", fake_history)
    monkeypatch.setattr(database, "save", fake_save)
    monkeypatch.setattr(database, "recent", fake_recent)

    monkeypatch.setattr(
        database,
        "now",
        lambda: datetime.now(timezone.utc).replace(microsecond=0),
    )

    # Mock AI service.
    monkeypatch.setattr(
        ai_service,
        "generate_reply",
        lambda history, query: f"{len(history)}:{query}",
    )

    app = create_app()

    # IMPORTANT:
    # Use localhost because /api/logs allows
    # only local client addresses.
    with TestClient(
        app,
        client=("127.0.0.1", 1234),
    ) as test_client:
        yield test_client


# --------------------------------------------------
# Helper function
# --------------------------------------------------

def post(client, **overrides):

    body = {
        "message": "Hi",
        "session_id": "s",
        "request_id": "r1",
        "input_type": "Text",
    }

    body.update(overrides)

    return client.post("/api/chat", json=body)


# --------------------------------------------------
# Chat and logging tests
# --------------------------------------------------

def test_logging_context_and_types(client):

    start = datetime.now(timezone.utc).replace(microsecond=0)

    response = post(client)

    assert response.status_code == 200
    assert response.json()["reply"] == "0:Hi"
    assert response.json()["logged"] is True

    # Browser-transcribed voice message.
    response = post(
        client,
        request_id="r2",
        input_type="Voice",
    )

    assert response.status_code == 200
    assert response.json()["reply"] == "1:Hi"

    # Duplicate request.
    duplicate = post(
        client,
        request_id="r2",
    )

    assert duplicate.status_code == 200
    assert duplicate.json()["reply"] == "1:Hi"

    # Verify logs.
    rows = client.get("/api/logs").json()

    assert [r["input_type"] for r in rows] == [
        "Voice",
        "Text",
    ]

    timestamp = datetime.fromisoformat(rows[0]["timestamp"])

    assert start <= timestamp <= datetime.now(timezone.utc)


# --------------------------------------------------
# Validation tests
# --------------------------------------------------

@pytest.mark.parametrize(
    "overrides",
    [
        {"message": "  "},
        {"input_type": "x"},
        {"session_id": None},
        {"request_id": None},
    ],
)
def test_validation(client, overrides):

    response = post(client, **overrides)

    assert response.status_code == 400


def test_message_too_long(client, monkeypatch):

    monkeypatch.setattr(
        config,
        "MAX_QUERY_CHARS",
        5,
    )

    response = post(
        client,
        message="This message is too long",
    )

    assert response.status_code == 400


# --------------------------------------------------
# AI failure test
# --------------------------------------------------

def test_ai_failure_not_logged(client, monkeypatch):

    def fail(history, query):
        raise ai_service.AIError("down")

    monkeypatch.setattr(
        ai_service,
        "generate_reply",
        fail,
    )

    response = post(client)

    assert response.status_code == 502
    assert client.get("/api/logs").json() == []


# --------------------------------------------------
# Database write failure test
# --------------------------------------------------

def test_write_failure_still_replies(client, monkeypatch):

    def fail(*args):
        raise psycopg.OperationalError("Database write failed")

    monkeypatch.setattr(
        database,
        "save",
        fail,
    )

    response = post(client)

    assert response.status_code == 200
    assert response.json()["reply"] == "0:Hi"
    assert response.json()["logged"] is False


# --------------------------------------------------
# Remote logs protection
# --------------------------------------------------

def test_remote_logs_blocked(monkeypatch):

    monkeypatch.setattr(
        database,
        "init_db",
        lambda: None,
    )

    app = create_app()

    with TestClient(
        app,
        client=("10.0.0.2", 1234),
    ) as remote_client:

        response = remote_client.get("/api/logs")

    assert response.status_code == 403


# --------------------------------------------------
# Groq endpoint removal test
# --------------------------------------------------

def test_transcribe_endpoint_removed(client):

    response = client.post("/api/transcribe")

    assert response.status_code == 404
