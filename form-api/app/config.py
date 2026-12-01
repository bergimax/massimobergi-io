"""Settings read from the environment (the env file of the systemd unit). Never logged."""
from __future__ import annotations

import os
from dataclasses import dataclass

PLACEHOLDER = "CHANGE_ME"
REQUIRED = ("SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASSWORD", "MAIL_TO", "MAIL_FROM", "RATE_SALT", "DB_PATH")


class ConfigError(Exception):
    """A setting is missing or still the placeholder. The message names variables, never values."""


@dataclass(frozen=True)
class Settings:
    smtp_host: str
    smtp_port: int
    smtp_user: str
    smtp_password: str = ""
    mail_to: str = ""
    mail_from: str = ""
    rate_salt: str = ""
    db_path: str = ""
    # STARTTLS and login are always on in production; SMTP_STARTTLS=0 is accepted only for a sink on the same machine (local tests).
    smtp_starttls: bool = True
    # Provisional anti-spam parameters (task 030, A3).
    rate_per_hour: int = 5
    rate_per_day: int = 20
    max_body_bytes: int = 16 * 1024
    # Peers whose X-Forwarded-For is believed: Caddy on the same machine only.
    trusted_proxies: tuple[str, ...] = ("127.0.0.1", "::1")

    def is_complete(self) -> bool:
        values = (self.smtp_host, self.smtp_user, self.smtp_password, self.mail_to, self.mail_from, self.rate_salt, self.db_path)
        return all(v and v != PLACEHOLDER for v in values) and self.smtp_port > 0


def load_settings(env: dict[str, str] | None = None) -> Settings:
    env = dict(os.environ if env is None else env)
    bad = [name for name in REQUIRED if not env.get(name, "").strip() or env[name].strip() == PLACEHOLDER]
    if bad:
        raise ConfigError("missing or placeholder settings: " + ", ".join(bad))
    try:
        port = int(env["SMTP_PORT"])
    except ValueError as exc:
        raise ConfigError("SMTP_PORT must be a number") from exc
    starttls = env.get("SMTP_STARTTLS", "1").strip() != "0"
    if not starttls and env["SMTP_HOST"].strip() not in ("127.0.0.1", "localhost", "::1"):
        raise ConfigError("SMTP_STARTTLS=0 is allowed only for a local test sink")
    return Settings(
        smtp_host=env["SMTP_HOST"].strip(),
        smtp_port=port,
        smtp_user=env["SMTP_USER"].strip(),
        smtp_password=env["SMTP_PASSWORD"],
        mail_to=env["MAIL_TO"].strip(),
        mail_from=env["MAIL_FROM"].strip(),
        rate_salt=env["RATE_SALT"],
        db_path=env["DB_PATH"].strip(),
        smtp_starttls=starttls,
    )
