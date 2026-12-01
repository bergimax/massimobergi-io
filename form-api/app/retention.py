"""Retention (D-027): delete requests whose last contact is older than 12 months.

    python -m app.retention                      purge expired rows, then VACUUM (daily timer)
    python -m app.retention touch <id>           the thread is still active: last contact = now
    python -m app.retention delete <id>          delete one request
    python -m app.retention delete --email <a>   delete every request of that address (deletion request)

Only DB_PATH is read from the environment. Output carries counts, never personal data.
"""
from __future__ import annotations

import argparse
import os
import sqlite3
import sys
from datetime import datetime, timezone

from . import db


def months_ago(now: datetime, months: int) -> datetime:
    total = now.year * 12 + (now.month - 1) - months
    year, month = divmod(total, 12)
    month += 1
    leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
    day = min(now.day, [31, 29 if leap else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1])
    return now.replace(year=year, month=month, day=day)


def purge(conn: sqlite3.Connection, now: datetime | None = None, months: int = 12) -> int:
    now = now or datetime.now(timezone.utc)
    cutoff = months_ago(now, months).strftime("%Y-%m-%dT%H:%M:%SZ")
    cur = conn.execute("DELETE FROM contacts WHERE last_contact_at < ?", (cutoff,))
    conn.execute("DELETE FROM rate_hits WHERE at < ?", (now.timestamp() - 86400,))
    conn.commit()
    conn.execute("VACUUM")
    return cur.rowcount


def touch(conn: sqlite3.Connection, row_id: int, when: str | None = None) -> int:
    cur = conn.execute("UPDATE contacts SET last_contact_at = ? WHERE id = ?", (when or db.now_iso(), row_id))
    conn.commit()
    return cur.rowcount


def delete_id(conn: sqlite3.Connection, row_id: int) -> int:
    cur = conn.execute("DELETE FROM contacts WHERE id = ?", (row_id,))
    conn.commit()
    conn.execute("VACUUM")
    return cur.rowcount


def delete_email(conn: sqlite3.Connection, email: str) -> int:
    cur = conn.execute("DELETE FROM contacts WHERE lower(email) = lower(?)", (email,))
    conn.commit()
    conn.execute("VACUUM")
    return cur.rowcount


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m app.retention")
    sub = parser.add_subparsers(dest="cmd")
    t = sub.add_parser("touch")
    t.add_argument("id", type=int)
    d = sub.add_parser("delete")
    d.add_argument("id", type=int, nargs="?")
    d.add_argument("--email")
    args = parser.parse_args(argv)
    path = os.environ.get("DB_PATH", "").strip()
    if not path:
        print("DB_PATH is not set", file=sys.stderr)
        return 2
    conn = db.connect(path)
    try:
        if args.cmd == "touch":
            n = touch(conn, args.id)
            print(f"touched {n} row(s)")
            return 0 if n else 1
        if args.cmd == "delete":
            if (args.id is None) == (args.email is None):
                print("give either an id or --email", file=sys.stderr)
                return 2
            n = delete_id(conn, args.id) if args.id is not None else delete_email(conn, args.email)
            print(f"deleted {n} row(s)")
            return 0 if n else 1
        print(f"purged {purge(conn)} row(s)")
        return 0
    finally:
        conn.close()


if __name__ == "__main__":
    raise SystemExit(main())
