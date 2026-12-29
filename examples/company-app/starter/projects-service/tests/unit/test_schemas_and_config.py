import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

import app.__main__ as entrypoint
from app.config import Settings
from app.main import create_app
from app.schemas import ProjectWrite
from tests.fakes import FakeFlags


@pytest.mark.parametrize(
    ("given", "expected"),
    [
        ("postgresql://u:p@db:5432/projects", "postgresql+psycopg://u:p@db:5432/projects"),
        ("postgres://u:p@db/projects", "postgresql+psycopg://u:p@db/projects"),
        ("postgresql+psycopg://u:p@db/projects", "postgresql+psycopg://u:p@db/projects"),
    ],
)
def test_database_url_uses_psycopg(given, expected):
    assert Settings(database_url=given).database_url == expected


def test_project_write_trims_and_defaults():
    body = ProjectWrite.model_validate({"name": "  Mobile  ", "startDate": "2026-04-01"})

    assert body.name == "Mobile"
    assert body.description == ""
    assert body.status == "planned"


def test_project_write_rejects_blank_name_and_unknown_status():
    with pytest.raises(ValidationError) as excinfo:
        ProjectWrite.model_validate({"name": "   ", "startDate": "2026-04-01", "status": "done"})

    fields = {e["loc"][0] for e in excinfo.value.errors()}
    assert fields == {"name", "status"}


UNREACHABLE_DB = "postgresql://unused:unused@localhost:1/unused"


def test_migrate_on_startup_defaults_on_and_reads_the_environment(monkeypatch):
    assert Settings(database_url=UNREACHABLE_DB).migrate_on_startup is True

    monkeypatch.setenv("MIGRATE_ON_STARTUP", "false")
    assert Settings(database_url=UNREACHABLE_DB).migrate_on_startup is False


def test_startup_skips_migrations_when_switched_off():
    # With migrations and seeding off, startup never touches the database, so an
    # unreachable one is fine. With either on, this would fail to connect.
    settings = Settings(database_url=UNREACHABLE_DB, migrate_on_startup=False, seed_data=False)

    with TestClient(create_app(settings, flags=FakeFlags())) as client:
        assert client.get("/healthz").status_code == 200


def test_migrate_command_runs_migrations_and_does_not_serve(monkeypatch):
    calls = []
    monkeypatch.setattr(entrypoint, "run_migrations", lambda engine: calls.append(engine))
    monkeypatch.setattr(entrypoint.uvicorn, "run", lambda *a, **k: pytest.fail("served requests"))

    entrypoint.main(["migrate"])

    assert len(calls) == 1
