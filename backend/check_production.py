"""Fail fast if the API is started without a complete production configuration.

Run this before uvicorn in the deployment start command. Values are never printed.
"""
import sys
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.app.core.config import settings  # noqa: E402
from backend.app.db.session import normalize_database_url  # noqa: E402


def fail(message: str) -> None:
    print(f"Production configuration error: {message}", file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    if settings.APP_ENV != "production":
        fail("APP_ENV must be 'production'.")

    if normalize_database_url(settings.DATABASE_URL).startswith("sqlite"):
        fail("DATABASE_URL must point to a persistent PostgreSQL/Supabase database.")

    if settings.PAYMENT_MODE == "test":
        fail("PAYMENT_MODE=test is not allowed in production. Use 'manual' or 'selcom'.")

    if settings.MEDIA_STORAGE != "supabase":
        fail("MEDIA_STORAGE must be 'supabase' in production.")

    supabase_url = settings.SUPABASE_URL.strip()
    if not supabase_url.startswith("https://") or urlparse(supabase_url).scheme in {
        "postgres",
        "postgresql",
    }:
        fail("SUPABASE_URL must be the HTTPS Supabase project URL, not a database URL.")

    if not settings.COOKIE_SECURE:
        fail("COOKIE_SECURE must be true in production.")

    frontend_origin = f"{urlparse(settings.FRONTEND_PUBLIC_URL).scheme}://{urlparse(settings.FRONTEND_PUBLIC_URL).netloc}"
    api_origin = f"{urlparse(settings.API_PUBLIC_URL).scheme}://{urlparse(settings.API_PUBLIC_URL).netloc}"
    if frontend_origin not in settings.CORS_ORIGINS:
        fail("CORS_ORIGINS must include the exact FRONTEND_PUBLIC_URL origin.")

    if frontend_origin != api_origin and settings.COOKIE_SAMESITE.lower() != "none":
        fail("Frontend and API are on different sites: COOKIE_SAMESITE must be 'none'.")

    if not all((settings.SMTP_HOST, settings.SMTP_USER, settings.SMTP_PASS)):
        fail("SMTP_HOST, SMTP_USER and SMTP_PASS are required for order notifications.")

    print(
        "Production backend configuration OK: "
        f"APP_ENV={settings.APP_ENV}, PAYMENT_MODE={settings.PAYMENT_MODE}, "
        f"MEDIA_STORAGE={settings.MEDIA_STORAGE}, CORS origins={len(settings.CORS_ORIGINS)}."
    )


if __name__ == "__main__":
    main()
