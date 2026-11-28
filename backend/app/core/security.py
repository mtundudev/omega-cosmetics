import hashlib
import hmac
import secrets
import time
from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from backend.app.core.config import settings
from backend.app.db.session import get_db
from backend.app.models.admin_credential import AdminCredential

PASSWORD_HASH_PREFIX = "pbkdf2_sha256"
PASSWORD_HASH_ITERATIONS = 600_000

def verify_password(plain_password: str, expected_password: str) -> bool:
    """Verify either the configured plain password or a persisted PBKDF2 hash."""
    if not plain_password or not expected_password:
        return False
    if expected_password.startswith(f"{PASSWORD_HASH_PREFIX}$"):
        try:
            scheme, iteration_text, salt_text, expected_digest = expected_password.split("$", 3)
            iterations = int(iteration_text)
            salt = bytes.fromhex(salt_text)
            digest = bytes.fromhex(expected_digest)
        except (ValueError, TypeError):
            return False
        if (
            scheme != PASSWORD_HASH_PREFIX
            or iterations < 100_000
            or iterations > 1_000_000
            or len(salt) != 16
            or len(digest) != 32
        ):
            return False
        actual_digest = hashlib.pbkdf2_hmac(
            "sha256",
            plain_password.encode("utf-8"),
            salt,
            iterations,
        )
        return hmac.compare_digest(actual_digest, digest)
    return secrets.compare_digest(
        plain_password.encode("utf-8"),
        expected_password.encode("utf-8"),
    )

def hash_password(password: str) -> str:
    if not password:
        raise ValueError("Password cannot be empty.")
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PASSWORD_HASH_ITERATIONS,
    )
    return f"{PASSWORD_HASH_PREFIX}${PASSWORD_HASH_ITERATIONS}${salt.hex()}${digest.hex()}"

def create_admin_session(session_version: int = 0) -> str:
    expires_at = str(int(time.time()) + settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60)
    payload = f"{expires_at}.{session_version}"
    signature = hmac.new(
        settings.SECRET_KEY.encode("utf-8"),
        payload.encode("ascii"),
        hashlib.sha256,
    ).hexdigest()
    return f"{payload}.{signature}"


def is_authenticated_admin(request: Request, db: Session) -> bool:
    """
    Check whether the request contains a valid, signed admin session cookie.
    """
    cookie_val = request.cookies.get(settings.ADMIN_SESSION_COOKIE)
    if not cookie_val or not settings.SECRET_KEY:
        return False

    try:
        parts = cookie_val.split(".")
        if len(parts) == 2:
            expires_at, signature = parts
            session_version = 0
            payload = expires_at
        elif len(parts) == 3:
            expires_at, version_text, signature = parts
            if not version_text.isascii() or not version_text.isdecimal():
                return False
            session_version = int(version_text)
            payload = f"{expires_at}.{version_text}"
        else:
            return False
        if not expires_at.isascii() or not expires_at.isdecimal():
            return False
        if int(expires_at) <= int(time.time()):
            return False
    except (ValueError, TypeError):
        return False

    if len(signature) != 64 or any(character not in "0123456789abcdef" for character in signature):
        return False

    expected_signature = hmac.new(
        settings.SECRET_KEY.encode("utf-8"),
        payload.encode("ascii"),
        hashlib.sha256,
    ).hexdigest()
    if not secrets.compare_digest(signature, expected_signature):
        return False
    credential = db.get(AdminCredential, 1)
    current_version = credential.session_version if credential else 0
    return session_version == current_version


def require_admin(request: Request, db: Session = Depends(get_db)) -> bool:
    """Dependency for admin-protected routes."""
    if not is_authenticated_admin(request, db):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Hujaidhinishwa kama admin. Tafadhali ingia kwanza."
        )
    return True
