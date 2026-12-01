import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


class FakeMailer:
    def __init__(self):
        self.sent = []
        self.fail = False

    def send(self, msg):
        if self.fail:
            raise ConnectionRefusedError("smtp down")
        self.sent.append(msg)


@pytest.fixture
def settings(tmp_path):
    return Settings(
        smtp_host="smtp.test.invalid", smtp_port=587, smtp_user="sender@test.invalid", smtp_password="test-only-secret",
        mail_to="inbox@test.invalid", mail_from="sender@test.invalid", rate_salt="test-salt",
        db_path=str(tmp_path / "state" / "form.sqlite3"),
    )


@pytest.fixture
def mailer(): return FakeMailer()


@pytest.fixture
def make_client(settings, mailer):
    def make(peer="127.0.0.1"):
        return TestClient(create_app(settings, mailer), client=(peer, 50000))
    return make


@pytest.fixture
def client(make_client): return make_client()


@pytest.fixture
def valid():
    return {
        "name": "Mario Rossi", "email": "mario@example.test", "organisation": "Scuola Esempio", "phone": "000 0000000",
        "request_type": "training", "message": "Vorrei un corso di AI base.", "consent": True, "website": "",
    }
