from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
import os
from dotenv import load_dotenv
from db import db
import secrets
import time
from typing import Optional

# Load environment variables
load_dotenv()
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")  # fallback to local

# OAuth2 scheme for securing endpoints
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# In-memory token storage (temporary - better to use MongoDB or Redis)
password_reset_tokens = {}
RESET_TOKEN_EXPIRY_SECONDS = 3600  # 1 hour

# 🔐 Get current user by token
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
    # Ensure phone_number is included in the returned user dict
    return user

# 🔄 Generate password reset token
def generate_password_reset_token(email: str) -> str:
    token = secrets.token_urlsafe(32)
    password_reset_tokens[token] = {
        "email": email,
        "expires": time.time() + RESET_TOKEN_EXPIRY_SECONDS
    }
    return token

# ✅ Verify password reset token
def verify_password_reset_token(token: str) -> Optional[str]:
    data = password_reset_tokens.get(token)
    if not data:
        return None
    if data["expires"] < time.time():
        del password_reset_tokens[token]
        return None
    return data["email"]

# 📧 Send password reset email (prints to console for demo)
def send_password_reset_email(email: str, token: str):
    reset_link = f"{FRONTEND_URL}/reset-password?token={token}"
    print(f"[Password Reset Email] To: {email} | Link: {reset_link}")

    # ✅ You can later replace with actual email sending:
    # sendgrid/mailgun/smtp logic here
