from fastapi import Header, HTTPException

from app.core.db import async_session_factory
from app.core.security import decode_access_token
from app.models import User


async def get_user_from_token(token: str) -> User | None:
    user_id = decode_access_token(token)
    if not user_id:
        return None
    async with async_session_factory() as session:
        return await session.get(User, user_id)


async def get_current_user(authorization: str | None = Header(default=None)) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.removeprefix("Bearer ").strip()
    user = await get_user_from_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user
