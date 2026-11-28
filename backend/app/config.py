from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "Zorant Backend"
    database_url: str = "sqlite:///./zorant.db"
    frontend_url: str = "http://localhost:5173"
    secret_key: str = "change-this-in-development"
    access_token_expire_minutes: int = 30

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()
