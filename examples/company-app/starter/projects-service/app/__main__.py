"""Entry point: `python -m app` (wrapped by `opentelemetry-instrument` in the container).

One process, one worker, no --reload. The OpenTelemetry auto-instrumentation
patches libraries in the process it starts; uvicorn's reloader and worker
processes are forked children that would run without that setup (or break
the exporters), so telemetry silently goes missing.

`python -m app migrate` applies the migrations and exits without serving
requests, so a deployment can run them once, as their own step, and start
the service with MIGRATE_ON_STARTUP=false.
"""

import sys

import uvicorn

from app.config import get_settings
from app.db import make_engine, run_migrations
from app.logging_config import configure_logging


def main(argv: list[str] | None = None) -> None:
    args = sys.argv[1:] if argv is None else argv
    settings = get_settings()
    configure_logging(settings.log_level)

    if args == ["migrate"]:
        engine = make_engine(settings.database_url)
        try:
            run_migrations(engine)
        finally:
            engine.dispose()
        return

    from app.main import app  # import after logging is set up

    # log_config=None keeps uvicorn from replacing our JSON logging.
    uvicorn.run(app, host="0.0.0.0", port=settings.port, log_config=None)


if __name__ == "__main__":
    main()
