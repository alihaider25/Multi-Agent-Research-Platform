import time
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select

from app.core.db import async_session_factory
from app.core.security import create_access_token, hash_password, verify_password
from app.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/api/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    password: str = Field(min_length=8, max_length=255)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


def _user_out(user: User) -> dict:
    return {"id": user.id, "email": user.email, "name": user.name}


@router.post("/register")
async def register(body: RegisterRequest):
    async with async_session_factory() as session:
        existing = await session.scalar(select(User).where(User.email == body.email.lower()))
        if existing:
            raise HTTPException(status_code=409, detail="An account with this email already exists")

        user = User(
            id=f"user-{uuid.uuid4().hex[:12]}",
            email=body.email.lower(),
            name=body.name,
            password_hash=hash_password(body.password),
            created_at=int(time.time() * 1000),
        )
        session.add(user)
        await session.commit()

    return {"token": create_access_token(user.id), "user": _user_out(user)}


@router.post("/login")
async def login(body: LoginRequest):
    async with async_session_factory() as session:
        user = await session.scalar(select(User).where(User.email == body.email.lower()))

    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {"token": create_access_token(user.id), "user": _user_out(user)}


@router.get("/me")
async def me(current_user: User = Depends(get_current_user)):
    return _user_out(current_user)
