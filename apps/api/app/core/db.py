from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings

# utf8mb4 fixes real mojibake on MySQL (see docs/ARCHITECTURE.md); it's a
# MySQL-only connect arg, so it's skipped entirely on Postgres, where the
# default encoding is already UTF-8.
_connect_args = {"charset": "utf8mb4"} if settings.database_url.startswith("mysql") else {}

engine = create_async_engine(
    settings.normalized_database_url,
    echo=False,
    pool_pre_ping=True,
    connect_args=_connect_args,
)
async_session_factory = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_session() -> AsyncIterator[AsyncSession]:
    async with async_session_factory() as session:
        yield session
