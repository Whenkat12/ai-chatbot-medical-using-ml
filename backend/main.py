from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os
from datetime import datetime, timedelta
from reminders import router as reminders_router
from appointments import router as appointments_router
from symptoms import router as symptoms_router
from hospital import router as hospitals_router
from chatbot import router as chatbot_router
from fastapi.responses import JSONResponse
from auth_utils import generate_password_reset_token, verify_password_reset_token, send_password_reset_email
from db import db
from ml_diagnosis import router as ml_router

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

app = FastAPI()

# CORS for frontend-backend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to your frontend URL in production!
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = AsyncIOMotorClient(MONGO_URI)
db = client["mediguide"]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

class User(BaseModel):
    username: str
    email: str
    password: str

class UserInDB(User):
    hashed_password: str

def create_access_token(data: dict, expires_delta: int = 60):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=expires_delta)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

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

@app.post("/auth/register")
async def register(user: User):
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = pwd_context.hash(user.password)
    user_dict = user.dict()
    user_dict["password"] = hashed_password
    await db.users.insert_one(user_dict)
    return {"msg": "User registered successfully"}

@app.post("/auth/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await db.users.find_one({"email": form_data.username})
    if not user or not pwd_context.verify(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access_token = create_access_token({"email": user["email"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/auth/forgot-password")
async def forgot_password(request: Request):
    data = await request.json()
    email = data.get("email")
    if not email:
        return JSONResponse(status_code=400, content={"detail": "Email is required"})
    user = db.users.find_one({"email": email})
    if not user:
        # For security, don't reveal if user exists
        return {"msg": "If the email is registered, a reset link has been sent."}
    token = generate_password_reset_token(email)
    send_password_reset_email(email, token)
    return {"msg": "If the email is registered, a reset link has been sent."}

@app.post("/auth/reset-password")
async def reset_password(request: Request):
    data = await request.json()
    token = data.get("token")
    new_password = data.get("new_password")
    if not token or not new_password:
        return JSONResponse(status_code=400, content={"detail": "Token and new password are required"})
    email = verify_password_reset_token(token)
    if not email:
        return JSONResponse(status_code=400, content={"detail": "Invalid or expired token"})
    # Update password in DB (hash as needed)
    db.users.update_one({"email": email}, {"$set": {"password": new_password}})
    return {"msg": "Password reset successful. You can now log in with your new password."}

@app.get("/protected")
async def protected_route(current_user: dict = Depends(get_current_user)):
    return {"msg": f"Hello, {current_user['username']}! This is a protected route."}

app.include_router(reminders_router)
app.include_router(appointments_router)
app.include_router(symptoms_router)
app.include_router(hospitals_router)
app.include_router(chatbot_router)
app.include_router(ml_router)