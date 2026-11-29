from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


DEV_SECRET_KEY = "change-this-in-development"
MIN_SECRET_KEY_LENGTH = 32
PLACEHOLDER_MARKERS = ("change-this", "change-me", "changeme", "dev-only", "secret-key-here")


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "Zorant Backend"
    database_url: str = "sqlite:///./zorant.db"
    frontend_url: str = "http://localhost:5173"
    secret_key: str = DEV_SECRET_KEY
    access_token_expire_minutes: int = 30

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @model_validator(mode="after")
    def require_strong_secret_in_production(self) -> "Settings":
        """Refuse to start in production with a missing, short, or placeholder secret.

        A weak signing key would let anyone forge login tokens, so there is
        no silent fallback outside development.
        """
        if self.app_env.strip().lower() != "production":
            return self

        key = self.secret_key.strip()
        lowered = key.lower()
        if len(key) < MIN_SECRET_KEY_LENGTH or any(marker in lowered for marker in PLACEHOLDER_MARKERS):
            raise ValueError(
                "SECRET_KEY must be set to a random value of at least "
                f"{MIN_SECRET_KEY_LENGTH} characters when APP_ENV=production. "
                'Generate one with: python -c "import secrets; print(secrets.token_urlsafe(64))"'
            )
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
