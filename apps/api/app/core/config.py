from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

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
        """Managed Postgres providers (Render, Neon, ...) hand out a plain
        postgres:// or postgresql:// connection string with libpq-style query
        params like sslmode=require. SQLAlchemy's async engine needs the
        +asyncpg driver suffix, and asyncpg's connect() doesn't understand
        sslmode at all (it raises on an unexpected kwarg) — that param gets
        stripped here and re-applied as an ssl connect_arg instead (see
        database_connect_args). This lets the raw DATABASE_URL a provider
        gives you be pasted in as-is."""
        url = self.database_url
        if url.startswith("postgres://"):
            url = "postgresql+asyncpg://" + url[len("postgres://") :]
        elif url.startswith("postgresql://") and "+asyncpg" not in url:
            url = "postgresql+asyncpg://" + url[len("postgresql://") :]
        else:
            return url

        parts = urlsplit(url)
        query = dict(parse_qsl(parts.query))
        query.pop("sslmode", None)
        return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))

    @property
    def database_connect_args(self) -> dict:
        if self.database_url.startswith("mysql"):
            return {"charset": "utf8mb4"}
        if self.database_url.startswith(("postgres://", "postgresql://")):
            query = dict(parse_qsl(urlsplit(self.database_url).query))
            sslmode = query.get("sslmode")
            if sslmode and sslmode != "disable":
                return {"ssl": "require"}
        return {}


settings = Settings()
