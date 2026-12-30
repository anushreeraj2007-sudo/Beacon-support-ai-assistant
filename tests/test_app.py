import sqlite3
from datetime import datetime, timezone
import pytest
import config
from app import create_app
from backend import ai_service, database


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DATABASE_PATH", str(tmp_path / "t.db"))
    monkeypatch.setattr(ai_service, "generate_reply", lambda h, q: f"{len(h)}:{q}")  # test double only
    return create_app().test_client()


def post(client, **over):
    body = dict(message="Hi", session_id="s", request_id="r1", input_type="Text") | over
    return client.post("/api/chat", json=body)


def test_logging_context_and_types(client):
    start = datetime.now(timezone.utc).replace(microsecond=0)
    post(client)
    assert post(client, request_id="r2", input_type="Voice").json["reply"] == "1:Hi"
    post(client, request_id="r2")  # duplicate
    rows = client.get("/api/logs").json
    assert [r["input_type"] for r in rows] == ["Voice", "Text"]
    assert start <= datetime.fromisoformat(rows[0]["timestamp"]) <= datetime.now(timezone.utc)


@pytest.mark.parametrize("over", [{"message": "  "}, {"input_type": "x"}, {"session_id": None}])
def test_validation(client, over):
    assert post(client, **over).status_code == 400


def test_ai_failure_not_logged(client, monkeypatch):
    def fail(h, q):
        raise ai_service.AIError("down")
    monkeypatch.setattr(ai_service, "generate_reply", fail)
    assert post(client).status_code == 502
    assert database.recent() == []


def test_write_failure_still_replies(client, monkeypatch):
    def fail(*a):
        raise sqlite3.OperationalError
    monkeypatch.setattr(database, "save", fail)
    assert post(client).json["logged"] is False


def test_remote_logs_blocked(client):
    assert client.get("/api/logs", environ_base={"REMOTE_ADDR": "10.0.0.2"}).status_code == 403
