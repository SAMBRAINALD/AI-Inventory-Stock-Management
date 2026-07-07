from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Defaults to a local SQLite file so the API runs with zero setup.
    # For production, set DATABASE_URL in .env / Render Environment, e.g.:
    # postgresql://inventory_user:inventory_pass@host:5432/inventory_db
    database_url: str = "sqlite:///./inventory.db"
    secret_key: str = "dev-secret-key-change-me"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    environment: str = "development"

    # Optional: set this to power the AI Assistant with a real LLM (Claude).
    anthropic_api_key: str | None = None

    class Config:
        env_file = ".env"

    @property
    def sqlalchemy_database_url(self) -> str:
        """Return a SQLAlchemy-compatible database URL.

        Render and some Postgres providers may give URLs beginning with
        postgres://, but SQLAlchemy 2.x expects postgresql://.
        This keeps local SQLite working and makes Render Postgres plug-and-play.
        """
        if self.database_url.startswith("postgres://"):
            return self.database_url.replace("postgres://", "postgresql://", 1)
        return self.database_url


settings = Settings()
