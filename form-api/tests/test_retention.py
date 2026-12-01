import sqlite3
from datetime import datetime, timezone

from app import db, retention

NOW = datetime(2027, 3, 15, 12, 0, tzinfo=timezone.utc)


def add(conn, when, email="a@example.test"):
    return db.insert_contact(conn, {"name": "N", "email": email, "request_type": "other", "message": "m"}, when=when)


def count(conn):
    return conn.execute("SELECT COUNT(*) FROM contacts").fetchone()[0]


def test_eleven_months_kept_thirteen_deleted(tmp_path):
    conn = db.connect(str(tmp_path / "d" / "x.sqlite3"))
    add(conn, "2026-04-15T12:00:00Z")  # 11 months
    old = add(conn, "2026-02-15T12:00:00Z")  # 13 months
    assert retention.purge(conn, NOW) == 1
    ids = [r[0] for r in conn.execute("SELECT id FROM contacts")]
    assert old not in ids and len(ids) == 1


def test_months_ago_handles_month_end():
    assert retention.months_ago(datetime(2028, 2, 29, tzinfo=timezone.utc), 12).day == 28
    assert retention.months_ago(datetime(2027, 1, 31, tzinfo=timezone.utc), 12).year == 2026


def test_touch_extends(tmp_path):
    conn = db.connect(str(tmp_path / "d" / "x.sqlite3"))
    rid = add(conn, "2026-01-01T00:00:00Z")
    assert retention.touch(conn, rid, when="2027-03-01T00:00:00Z") == 1
    assert retention.purge(conn, NOW) == 0 and count(conn) == 1


def test_delete_by_id_and_email(tmp_path):
    conn = db.connect(str(tmp_path / "d" / "x.sqlite3"))
    a = add(conn, "2027-03-01T00:00:00Z", "one@example.test")
    add(conn, "2027-03-01T00:00:00Z", "two@example.test")
    add(conn, "2027-03-02T00:00:00Z", "Two@Example.test")
    assert retention.delete_id(conn, a) == 1
    assert retention.delete_email(conn, "two@example.test") == 2
    assert count(conn) == 0


def test_cli(tmp_path, monkeypatch, capsys):
    path = str(tmp_path / "d" / "x.sqlite3")
    monkeypatch.setenv("DB_PATH", path)
    conn = db.connect(path)
    rid = add(conn, "2020-01-01T00:00:00Z")
    conn.close()
    assert retention.main(["touch", str(rid)]) == 0
    assert retention.main([]) == 0
    assert retention.main(["delete", "--email", "a@example.test"]) == 0
    assert retention.main(["delete", str(rid)]) == 1
    assert retention.main(["delete"]) == 2
    out = capsys.readouterr().out
    assert "a@example.test" not in out
    assert sqlite3.connect(path).execute("SELECT COUNT(*) FROM contacts").fetchone()[0] == 0
