"""SQLite storage. File mode 0600, directory 0700 (owned by the service user)."""
from __future__ import annotations

import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    last_contact_at TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    organisation TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    request_type TEXT NOT NULL,
    message TEXT NOT NULL,
    consent_at TEXT NOT NULL,
    mail_status TEXT NOT NULL DEFAULT 'pending' CHECK (mail_status IN ('pending', 'sent', 'failed'))
);
CREATE TABLE IF NOT EXISTS rate_hits (
    ip_hash TEXT NOT NULL,
    at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_hits_ip ON rate_hits (ip_hash, at);
"""


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def connect(path: str) -> sqlite3.Connection:
    """Open (and create if needed) the database with restrictive modes."""
    p = Path(path)
    p.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    old = os.umask(0o077)
    try:
        conn = sqlite3.connect(p, timeout=10)
    finally:
        os.umask(old)
    os.chmod(p, 0o600)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA)
    return conn


def insert_contact(conn: sqlite3.Connection, data: dict, when: str | None = None) -> int:
    when = when or now_iso()
    cur = conn.execute(
        "INSERT INTO contacts (created_at, last_contact_at, name, email, organisation, phone, request_type, message, consent_at)"
        " VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (when, when, data["name"], data["email"], data.get("organisation", ""), data.get("phone", ""),
         data["request_type"], data["message"], when),
    )
    conn.commit()
    return int(cur.lastrowid)


def set_mail_status(conn: sqlite3.Connection, row_id: int, status: str) -> None:
    conn.execute("UPDATE contacts SET mail_status = ? WHERE id = ?", (status, row_id))
    conn.commit()
