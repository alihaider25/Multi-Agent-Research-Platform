from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "mysql+aiomysql://root:@127.0.0.1:3307/ai_research_os"
    openrouter_api_key: str = ""
    openrouter_model: str = "openai/gpt-oss-20b:free"
    tavily_api_key: str = ""
    cors_origins: str = "http://localhost:3000"
    secret_key: str = "dev-only-insecure-secret-change-me"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def normalized_database_url(self) -> str:
        """Render (and most managed-Postgres providers) hand out a plain
        postgres:// or postgresql:// connection string, but SQLAlchemy's
        async engine needs the +asyncpg driver suffix. Normalize it here so
        the raw DATABASE_URL env var can be pasted in as-is on Render."""
        url = self.database_url
        if url.startswith("postgres://"):
            return "postgresql+asyncpg://" + url[len("postgres://") :]
        if url.startswith("postgresql://"):
            return "postgresql+asyncpg://" + url[len("postgresql://") :]
        return url


settings = Settings()
