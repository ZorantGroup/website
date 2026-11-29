from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from app.config import get_settings


password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return password_hash.verify(password, hashed_password)


# Hash of a random value nobody knows. Checking a password against it when
# the email does not exist makes a failed login take the same time whether
# the account exists or not, so response timing cannot reveal real emails.
_DUMMY_PASSWORD_HASH = password_hash.hash("zorant-timing-equaliser-not-a-real-password")


def burn_password_check(password: str) -> None:
    password_hash.verify(password, _DUMMY_PASSWORD_HASH)


def create_access_token(subject: str) -> str:
    settings = get_settings()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    payload = {"sub": subject, "exp": expires_at, "iat": datetime.now(timezone.utc), "type": "access"}
    return jwt.encode(payload, settings.secret_key, algorithm="HS256")


def decode_access_token(token: str) -> dict:
    settings = get_settings()
    return jwt.decode(token, settings.secret_key, algorithms=["HS256"], options={"require": ["sub", "exp", "type"]})
