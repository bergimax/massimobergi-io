import logging
import os
import sqlite3
import stat

import pytest


def rows(settings):
    c = sqlite3.connect(settings.db_path)
    c.row_factory = sqlite3.Row
    return c.execute("SELECT * FROM contacts").fetchall()


def test_valid_request_is_stored_and_mailed(client, valid, mailer, settings):
    r = client.post("/api/contact", json=valid)
    assert r.status_code == 200 and r.json() == {"status": "ok"}
    assert r.headers["cache-control"] == "no-store"
    assert len(mailer.sent) == 1
    msg = mailer.sent[0]
    assert msg["Reply-To"] == "mario@example.test"
    assert msg["To"] == settings.mail_to
    assert "Mario Rossi" not in msg["Subject"]
    [row] = rows(settings)
    assert row["mail_status"] == "sent" and row["consent_at"] and row["last_contact_at"]
    assert row["request_type"] == "training"


def test_optional_fields_may_be_missing(client, valid):
    for k in ("organisation", "phone", "website"):
        valid.pop(k)
    assert client.post("/api/contact", json=valid).status_code == 200


@pytest.mark.parametrize(
    "change",
    [
        {"name": ""}, {"name": "x" * 101}, {"name": "a\nb"},
        {"email": "not-an-email"}, {"email": "a@b"}, {"email": "a" * 250 + "@x.it"}, {"email": "a@b.it\nBcc: x@y.it"},
        {"organisation": "x" * 151}, {"phone": "x" * 31}, {"phone": "abc"}, {"phone": "1" * 31},
        {"request_type": "spam"}, {"request_type": ""},
        {"message": ""}, {"message": "x" * 5001},
        {"consent": False}, {"consent": "true"}, {"consent": None},
        {"unknown": "field"},
    ],
)
def test_invalid_fields_are_rejected(client, valid, mailer, settings, change):
    valid.update(change)
    r = client.post("/api/contact", json=valid)
    assert r.status_code == 422
    assert not mailer.sent
    assert not os.path.exists(settings.db_path) or rows(settings) == []


def test_missing_required_field(client, valid):
    del valid["message"]
    assert client.post("/api/contact", json=valid).status_code == 422


def test_limits_at_boundary_pass(client, valid):
    valid.update(name="n" * 100, organisation="o" * 150, message="m" * 5000, phone="1" * 30)
    valid["email"] = "a" * 64 + "@" + "b" * 60 + ".it"
    assert client.post("/api/contact", json=valid).status_code == 200


def test_bad_json_and_non_object(client):
    assert client.post("/api/contact", content=b"{nope", headers={"content-type": "application/json"}).status_code == 400
    assert client.post("/api/contact", json=["a"]).status_code == 400


def test_body_size_cap(client, valid):
    valid["message"] = "x" * 20000
    assert client.post("/api/contact", json=valid).status_code == 413


def test_honeypot_looks_like_success_and_does_nothing(client, valid, mailer, settings):
    valid["website"] = "http://spam.example"
    r = client.post("/api/contact", json=valid)
    assert r.status_code == 200 and r.json() == {"status": "ok"}
    assert not mailer.sent
    assert not os.path.exists(settings.db_path) or rows(settings) == []


def test_rate_limit_per_hour_then_429_with_retry_after(client, valid):
    for _ in range(5):
        assert client.post("/api/contact", json=valid).status_code == 200
    r = client.post("/api/contact", json=valid)
    assert r.status_code == 429 and int(r.headers["retry-after"]) > 0


def test_rate_limit_window_expires(settings, valid):
    from app import db, ratelimit
    conn = db.connect(settings.db_path)
    t0 = 1_000_000.0
    for i in range(5):
        assert ratelimit.check_and_record(conn, "s", "1.2.3.4", 5, 20, now=t0 + i) == 0
    assert ratelimit.check_and_record(conn, "s", "1.2.3.4", 5, 20, now=t0 + 10) > 0
    assert ratelimit.check_and_record(conn, "s", "1.2.3.4", 5, 20, now=t0 + 3700) == 0


def test_rate_limit_per_day(settings):
    from app import db, ratelimit
    conn = db.connect(settings.db_path)
    t = 2_000_000.0
    n = 0
    for i in range(20):
        t = 2_000_000.0 + i * 4000  # never more than 1 per hour window
        assert ratelimit.check_and_record(conn, "s", "1.2.3.4", 5, 20, now=t) == 0
        n += 1
    assert ratelimit.check_and_record(conn, "s", "1.2.3.4", 5, 20, now=t + 4000) > 0


def test_rate_limit_two_ips_independent(make_client, valid):
    c = make_client()
    for _ in range(5):
        assert c.post("/api/contact", json=valid, headers={"X-Forwarded-For": "10.0.0.1"}).status_code == 200
    assert c.post("/api/contact", json=valid, headers={"X-Forwarded-For": "10.0.0.1"}).status_code == 429
    assert c.post("/api/contact", json=valid, headers={"X-Forwarded-For": "10.0.0.2"}).status_code == 200


def test_spoofed_forwarded_for_from_non_proxy_is_ignored(make_client, valid):
    c = make_client(peer="203.0.113.9")
    for i in range(5):
        assert c.post("/api/contact", json=valid, headers={"X-Forwarded-For": f"10.0.0.{i}"}).status_code == 200
    assert c.post("/api/contact", json=valid, headers={"X-Forwarded-For": "10.9.9.9"}).status_code == 429


def test_proxy_takes_last_entry_not_a_prepended_fake(make_client, valid):
    c = make_client()
    for i in range(5):
        assert c.post("/api/contact", json=valid, headers={"X-Forwarded-For": f"6.6.6.{i}, 10.0.0.1"}).status_code == 200
    assert c.post("/api/contact", json=valid, headers={"X-Forwarded-For": "7.7.7.7, 10.0.0.1"}).status_code == 429


def test_counter_stores_hash_not_address(client, valid, settings):
    client.post("/api/contact", json=valid, headers={"X-Forwarded-For": "198.51.100.77"})
    c = sqlite3.connect(settings.db_path)
    hashes = [r[0] for r in c.execute("SELECT ip_hash FROM rate_hits")]
    assert hashes and all("198.51.100.77" not in h and len(h) == 64 for h in hashes)


def test_smtp_failure_keeps_row_and_returns_error(client, valid, mailer, settings):
    mailer.fail = True
    r = client.post("/api/contact", json=valid)
    assert r.status_code == 502 and r.json()["code"] == "mail_failed"
    [row] = rows(settings)
    assert row["mail_status"] == "failed" and row["message"] == valid["message"]


def test_health_ok_only_status(client):
    r = client.get("/api/contact/health")
    assert r.status_code == 200 and r.json() == {"status": "ok"}


def test_health_not_ok_when_config_incomplete(settings, mailer):
    from dataclasses import replace

    from fastapi.testclient import TestClient

    from app.main import create_app
    bad = replace(settings, smtp_password="CHANGE_ME")
    r = TestClient(create_app(bad, mailer)).get("/api/contact/health")
    assert r.status_code == 503 and r.json() == {"status": "error"}


def test_health_not_ok_when_db_cannot_open(settings, mailer, tmp_path):
    from dataclasses import replace

    from fastapi.testclient import TestClient

    from app.main import create_app
    blocker = tmp_path / "file"
    blocker.write_text("x")
    bad = replace(settings, db_path=str(blocker / "sub" / "x.sqlite3"))
    assert TestClient(create_app(bad, mailer)).get("/api/contact/health").status_code == 503


@pytest.mark.parametrize("path", ["/docs", "/redoc", "/openapi.json", "/", "/api/other"])
def test_no_other_routes(client, path):
    assert client.get(path).status_code == 404


def test_no_personal_data_in_logs(client, valid, mailer, caplog):
    caplog.set_level(logging.DEBUG)
    client.post("/api/contact", json=valid)
    mailer.fail = True
    client.post("/api/contact", json=valid)
    client.post("/api/contact", json={**valid, "email": "bad"})
    for _ in range(6):
        client.post("/api/contact", json=valid)
    text = caplog.text
    assert "status=" in text
    for secret in ("Mario", "Rossi", "mario@example.test", "Scuola Esempio", "0000000", "corso di AI", "test-only-secret"):
        assert secret not in text


def test_db_file_and_dir_modes(client, valid, settings):
    client.post("/api/contact", json=valid)
    assert stat.S_IMODE(os.stat(settings.db_path).st_mode) == 0o600
    assert stat.S_IMODE(os.stat(os.path.dirname(settings.db_path)).st_mode) == 0o700


def test_startup_fails_with_clear_message():
    from app.config import ConfigError, load_settings
    env = {k: "x" for k in ("SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "MAIL_TO", "MAIL_FROM", "RATE_SALT", "DB_PATH")}
    env["SMTP_PORT"] = "587"
    assert load_settings(env).smtp_port == 587
    env["SMTP_PASSWORD"] = "CHANGE_ME"
    del env["MAIL_TO"]
    with pytest.raises(ConfigError) as e:
        load_settings(env)
    assert "SMTP_PASSWORD" in str(e.value) and "MAIL_TO" in str(e.value)
