# auth_utils.py
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
import os
from dotenv import load_dotenv
from db import db
import secrets
import time
from typing import Optional

load_dotenv()
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        email: str = payload.get("email")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = await db.users.find_one({"email": email})
    if user is None:
        raise credentials_exception
    return user

# In-memory store for password reset tokens (for demo; use DB in production)
password_reset_tokens = {}

RESET_TOKEN_EXPIRY_SECONDS = 3600  # 1 hour


def generate_password_reset_token(email: str) -> str:
    token = secrets.token_urlsafe(32)
    password_reset_tokens[token] = {
        'email': email,
        'expires': time.time() + RESET_TOKEN_EXPIRY_SECONDS
    }
    return token


def verify_password_reset_token(token: str) -> Optional[str]:
    data = password_reset_tokens.get(token)
    if not data:
        return None
    if data['expires'] < time.time():
        del password_reset_tokens[token]
        return None
    return data['email']


def send_password_reset_email(email: str, token: str):
    reset_link = f"http://localhost:5173/reset-password?token={token}"
    # In production, send email here. For demo, just print the link.
    print(f"[Password Reset] Send to {email}: {reset_link}")
