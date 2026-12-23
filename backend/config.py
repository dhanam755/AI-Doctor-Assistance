from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_PLACEHOLDER_SECRETS = {
    "",
    "your-secret-key-here",
    "changeme",
    "change-me",
    "replace-with-a-real-secret",
}


class Settings(BaseSettings):
    database_url: str
    auth_secret: str
    auth_algorithm: str = "HS256"
    auth_token_minutes: int = 30
    frontend_origin: str = "http://localhost:3000"
    google_places_api_key: str = ""
    abdm_hfr_client_id: str = ""
    abdm_hfr_client_secret: str = ""
    abdm_hfr_base_url: str = ""
    osm_overpass_mirrors: str = (
        "https://maps.mail.ru/osm/tools/overpass/api/interpreter,"
        "https://overpass-api.de/api/interpreter,"
        "https://overpass.kumi.systems/api/interpreter"
    )

    @field_validator("auth_secret")
    @classmethod
    def validate_auth_secret(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned.lower() in _PLACEHOLDER_SECRETS or cleaned.lower().startswith("your-"):
            raise ValueError("AUTH_SECRET must be set to a non-placeholder secret value")
        return cleaned

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
