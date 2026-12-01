"""Per-IP rate limit. The counter keeps a salted hash of the address, never the address, for 24 hours."""
from __future__ import annotations

import hashlib
import sqlite3
import time

HOUR = 3600
DAY = 86400


def ip_hash(salt: str, ip: str) -> str:
    return hashlib.sha256(f"{salt}|{ip}".encode()).hexdigest()


def check_and_record(conn: sqlite3.Connection, salt: str, ip: str, per_hour: int, per_day: int,
                     now: float | None = None) -> int:
    """Return 0 if the request is allowed (and record it), else the Retry-After in seconds."""
    now = time.time() if now is None else now
    h = ip_hash(salt, ip)
    conn.execute("DELETE FROM rate_hits WHERE at < ?", (now - DAY,))
    hour = [r[0] for r in conn.execute("SELECT at FROM rate_hits WHERE ip_hash = ? AND at >= ? ORDER BY at", (h, now - HOUR))]
    day = [r[0] for r in conn.execute("SELECT at FROM rate_hits WHERE ip_hash = ? ORDER BY at", (h,))]
    wait = 0
    if len(hour) >= per_hour:
        wait = max(wait, int(hour[len(hour) - per_hour] + HOUR - now) + 1)
    if len(day) >= per_day:
        wait = max(wait, int(day[len(day) - per_day] + DAY - now) + 1)
    if wait:
        conn.commit()
        return wait
    conn.execute("INSERT INTO rate_hits (ip_hash, at) VALUES (?, ?)", (h, now))
    conn.commit()
    return 0
