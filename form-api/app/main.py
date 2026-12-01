"""Routes: POST /api/contact and GET /api/contact/health. Nothing else; no docs, no OpenAPI."""
from __future__ import annotations

import json
import logging
import re
import sqlite3
import threading
import uuid
from typing import Literal

from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator

from . import db, mailer, ratelimit
from .config import Settings, load_settings

log = logging.getLogger("form-api")

EMAIL_RE = re.compile(r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$")
PHONE_RE = re.compile(r"^[0-9 +().\-/]{3,30}$")
CONTROL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
NO_STORE = {"Cache-Control": "no-store"}

class ContactIn(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    email: str = Field(max_length=254)
    organisation: str = Field(default="", max_length=150)
    phone: str = Field(default="", max_length=30)
    request_type: Literal["ai", "it-support", "development", "training", "other"]
    message: str = Field(min_length=1, max_length=5000)
    consent: bool = Field(strict=True)
    website: str = Field(default="", max_length=200)  # honeypot

    @field_validator("name", "organisation")
    @classmethod
    def _no_newlines(cls, v: str) -> str:
        if "\n" in v or "\r" in v or CONTROL_RE.search(v):
            raise ValueError("invalid")
        return v

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        if len(v) > 254 or not EMAIL_RE.match(v):
            raise ValueError("invalid")
        return v

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        if v and not PHONE_RE.match(v):
            raise ValueError("invalid")
        return v

    @field_validator("message")
    @classmethod
    def _message(cls, v: str) -> str:
        if CONTROL_RE.search(v):
            raise ValueError("invalid")
        return v

    @field_validator("consent")
    @classmethod
    def _consent(cls, v: bool) -> bool:
        if v is not True:
            raise ValueError("required")
        return v


def _reply(status: int, body: dict, headers: dict | None = None) -> JSONResponse:
    return JSONResponse(body, status_code=status, headers={**NO_STORE, **(headers or {})})


def client_ip(request: Request, settings: Settings) -> str:
    peer = request.client.host if request.client else "unknown"
    if peer in settings.trusted_proxies:
        # Caddy sets X-Forwarded-For to the address it saw; the last entry is the one it added.
        xff = request.headers.get("x-forwarded-for", "")
        parts = [p.strip() for p in xff.split(",") if p.strip()]
        if parts:
            return parts[-1]
    return peer


def create_app(settings: Settings | None = None, mail_sender=None) -> FastAPI:
    settings = settings or load_settings()
    sender = mail_sender or mailer.SmtpMailer(settings)
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    lock = threading.Lock()  # one SQLite connection per request, writes serialised

    def open_db() -> sqlite3.Connection:
        return db.connect(settings.db_path)

    def handle(data: dict, ip: str) -> tuple[int, dict, dict]:
        with lock:
            conn = open_db()
            try:
                wait = ratelimit.check_and_record(conn, settings.rate_salt, ip, settings.rate_per_hour, settings.rate_per_day)
                if wait:
                    return 429, {"status": "error", "code": "rate_limited"}, {"Retry-After": str(wait)}
                row_id = db.insert_contact(conn, data)
                try:
                    sender.send(mailer.build_message(settings, data, row_id))
                except Exception as exc:  # noqa: BLE001 - only the class name is logged, never the message
                    db.set_mail_status(conn, row_id, "failed")
                    log.warning("mail delivery failed (%s)", type(exc).__name__)
                    return 502, {"status": "error", "code": "mail_failed"}, {}
                db.set_mail_status(conn, row_id, "sent")
                return 200, {"status": "ok"}, {}
            finally:
                conn.close()

    @app.middleware("http")
    async def access_log(request: Request, call_next):
        rid = uuid.uuid4().hex[:8]
        response = await call_next(request)
        rl = "limited" if response.status_code == 429 else "ok"
        log.info("req=%s %s status=%s rate=%s", rid, request.url.path, response.status_code, rl)
        return response

    @app.post("/api/contact")
    async def contact(request: Request):
        declared = request.headers.get("content-length")
        if declared and declared.isdigit() and int(declared) > settings.max_body_bytes:
            return _reply(413, {"status": "error", "code": "too_large"})
        raw = await request.body()
        if len(raw) > settings.max_body_bytes:
            return _reply(413, {"status": "error", "code": "too_large"})
        try:
            payload = json.loads(raw)
        except ValueError:
            return _reply(400, {"status": "error", "code": "bad_json"})
        if not isinstance(payload, dict):
            return _reply(400, {"status": "error", "code": "bad_json"})
        if isinstance(payload.get("website"), str) and payload["website"].strip():
            # Honeypot: the same answer as a real success, nothing stored, nothing sent.
            return _reply(200, {"status": "ok"})
        try:
            data = ContactIn(**payload).model_dump()
        except (ValidationError, TypeError) as exc:
            fields = sorted({str(e["loc"][0]) for e in exc.errors() if e.get("loc")}) if isinstance(exc, ValidationError) else []
            return _reply(422, {"status": "error", "code": "invalid", "fields": fields})
        data.pop("website", None)
        status, body, headers = await run_in_threadpool(handle, data, client_ip(request, settings))
        return _reply(status, body, headers)

    def db_ok() -> bool:
        conn = open_db()
        try:
            conn.execute("SELECT 1").fetchone()
        finally:
            conn.close()
        return settings.is_complete()

    @app.get("/api/contact/health")
    async def health():
        try:
            ok = await run_in_threadpool(db_ok)
        except Exception:  # noqa: BLE001
            ok = False
        return _reply(200 if ok else 503, {"status": "ok" if ok else "error"})

    return app


def app_factory() -> FastAPI:
    """Entry point for Uvicorn: `uvicorn app.main:app_factory --factory`."""
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
    try:
        return create_app()
    except Exception as exc:  # startup fails with a clear message, naming settings only
        raise SystemExit(f"form-api: {exc}") from exc
