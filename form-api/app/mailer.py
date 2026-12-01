"""Mail through Gmail SMTP (STARTTLS, port 587). No visitor text goes in a header except Reply-To (validated)."""
from __future__ import annotations

import smtplib
import ssl
from email.message import EmailMessage

from .config import Settings

TYPE_LABELS = {
    "ai": "AI",
    "it-support": "assistenza IT",
    "development": "sviluppo",
    "training": "formazione",
    "other": "altro",
}


def build_message(settings: Settings, data: dict, row_id: int) -> EmailMessage:
    msg = EmailMessage()
    msg["From"] = settings.mail_from
    msg["To"] = settings.mail_to
    msg["Reply-To"] = data["email"]
    msg["Subject"] = f"[massimobergi.io] Nuova richiesta #{row_id}: {TYPE_LABELS[data['request_type']]}"
    msg.set_content(
        "\n".join(
            [
                f"Nome: {data['name']}",
                f"Email: {data['email']}",
                f"Organizzazione: {data.get('organisation') or '-'}",
                f"Telefono: {data.get('phone') or '-'}",
                f"Tipo di richiesta: {TYPE_LABELS[data['request_type']]}",
                "",
                data["message"],
            ]
        )
    )
    return msg


class SmtpMailer:
    def __init__(self, settings: Settings):
        self.settings = settings

    def send(self, msg: EmailMessage) -> None:
        s = self.settings
        with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=15) as smtp:
            if s.smtp_starttls:
                smtp.starttls(context=ssl.create_default_context())
                smtp.login(s.smtp_user, s.smtp_password)
            smtp.send_message(msg)
