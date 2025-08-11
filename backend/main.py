from fastapi import FastAPI, HTTPException, Depends, status, Request, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from fastapi.responses import JSONResponse
import google.generativeai as genai

# All imports at the very top for PEP8 compliance
import os
from datetime import datetime, timedelta
from reminders import router as reminders_router
from appointments import router as appointments_router
from push_notifications import router as push_router
from user_profile import router as profile_router

from hospital import router as hospitals_router
from doctors import router as doctors_router
from chatbot import router as chatbot_router
from auth_utils import generate_password_reset_token, verify_password_reset_token, send_password_reset_email
from utils import send_email
from ml_diagnosis import router as ml_router
from chatbot import call_gemini_pro, MEDICAL_SYSTEM_PROMPT

# Gemini Chatbot router for Gemini API endpoint
chatbot_api_router = APIRouter()

# Load .env config
load_dotenv()


# Secure fallback defaults
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
JWT_SECRET = os.getenv("JWT_SECRET", "supersecretjwt")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)

# App setup
app = FastAPI(title="MediGuide API", version="1.0.0")

# CORS for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Update this in production to only allow your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB init
client = AsyncIOMotorClient(MONGO_URI)
db = client["mediguide"]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# Pydantic models
class User(BaseModel):
    username: str
    email: str
    password: str
    phone_number: str

class UserInDB(User):
    hashed_password: str

# Create JWT access token
def create_access_token(data: dict, expires_delta: int = 60):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=expires_delta)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

# Get current user from token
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

# ---------- AUTH ROUTES ----------

import random
import asyncio

otp_store = {}
OTP_EXPIRY_SECONDS = 300  # 5 minutes

@app.post("/auth/request-otp")
async def request_otp(request: Request):
    data = await request.json()
    email = data.get("email")
    if not email:
        return JSONResponse(status_code=400, content={"detail": "Email is required"})
    user = await db.users.find_one({"email": email})
    if not user:
        return JSONResponse(status_code=404, content={"detail": "User not found"})
    otp = str(random.randint(100000, 999999))
    otp_store[email] = {"otp": otp, "expires": datetime.utcnow().timestamp() + OTP_EXPIRY_SECONDS}
    subject = "Your MediGuide OTP Code"
    content = f"Your OTP code is: {otp}\nIt will expire in 5 minutes."
    await send_email(email, subject, content)
    return {"msg": "OTP sent to your email."}

@app.post("/auth/verify-otp")
async def verify_otp(request: Request):
    data = await request.json()
    email = data.get("email")
    otp = data.get("otp")
    if not email or not otp:
        return JSONResponse(status_code=400, content={"detail": "Email and OTP are required"})
    otp_data = otp_store.get(email)
    if not otp_data or otp_data["otp"] != otp:
        return JSONResponse(status_code=401, content={"detail": "Invalid OTP"})
    if datetime.utcnow().timestamp() > otp_data["expires"]:
        del otp_store[email]
        return JSONResponse(status_code=401, content={"detail": "OTP expired"})
    del otp_store[email]
    return {"msg": "OTP verified successfully"}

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
    user = await db.users.find_one({"email": email})
    if not user:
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
    hashed_password = pwd_context.hash(new_password)
    await db.users.update_one({"email": email}, {"$set": {"password": hashed_password}})
    return {"msg": "Password reset successful. You can now log in with your new password."}

@app.post("/auth/google")
async def google_auth(request: Request):
    data = await request.json()
    google_token = data.get("token")
    google_user = data.get("user")
    
    if not google_token or not google_user:
        raise HTTPException(status_code=400, detail="Google token and user data required")
    
    try:
        # In production, verify the token with Google's API
        # For now, we'll trust the Firebase authentication
        
        # Extract user data from Google
        email = google_user.get("email")
        name = google_user.get("name", "Google User")
        uid = google_user.get("uid")
        
        if not email:
            raise HTTPException(status_code=400, detail="Valid email required")
        
        # Check if user exists, if not create them
        existing_user = await db.users.find_one({"email": email})
        if not existing_user:
            # Create new user from Google data
            user_data = {
                "email": email,
                "username": name,
                "phone_number": "",  # Google doesn't provide phone by default
                "password": f"google_oauth_{uid}",  # No password for OAuth users
                "google_uid": uid,
                "created_at": datetime.utcnow().isoformat(),
                "last_login": datetime.utcnow().isoformat()
            }
            await db.users.insert_one(user_data)
            print(f"Created new Google user: {email}")
        else:
            # Update existing user with Google UID and last login
            update_data = {
                "google_uid": uid,
                "last_login": datetime.utcnow().isoformat()
            }
            # Update username if it's different
            if existing_user.get("username") != name:
                update_data["username"] = name
                
            await db.users.update_one(
                {"email": email},
                {"$set": update_data}
            )
            print(f"Authenticated existing Google user: {email}")
        
        # Generate JWT token
        access_token = create_access_token({"email": email})
        return {
            "access_token": access_token, 
            "token_type": "bearer", 
            "user": {
                "email": email,
                "name": name,
                "uid": uid
            }
        }
        
    except Exception as e:
        print(f"Google auth error: {e}")
        raise HTTPException(status_code=401, detail="Invalid Google authentication")

@app.get("/protected")
async def protected_route(current_user: dict = Depends(get_current_user)):
    return {"msg": f"Hello, {current_user['username']}! This is a protected route."}

@app.get("/")
async def root():
    return {"message": "✅ MediGuide backend is running!"}

# ---------- GEMINI CHATBOT ENDPOINT ----------



@app.post("/api/medical-bot")
async def medical_bot(request: Request):
    data = await request.json()
    user_query = data.get("query", "")
    print(f"Received query: {user_query}")
    
    if not user_query.strip():
        return JSONResponse({"response": "Please enter a question or describe your symptoms."})
    
    try:
        print("Calling enhanced Gemini API...")
        response = await call_gemini_pro(user_query, MEDICAL_SYSTEM_PROMPT)
        print(f"Enhanced response generated successfully")
        return JSONResponse({"response": response})
    except Exception as e:
        print(f"Enhanced chatbot error: {e}")
        # Provide helpful response even on error
        return JSONResponse({"response": f"I understand you're asking about '{user_query}'. This is an important health topic. For personalized medical advice, please consult with a healthcare professional."})

@chatbot_api_router.get("/test")
async def test_endpoint():
    return {"message": "Backend is working!", "timestamp": datetime.now().isoformat()}

app.include_router(chatbot_api_router, prefix="/api", tags=["Gemini Chatbot"])
# ---------- INCLUDE ROUTERS ----------
app.include_router(chatbot_router, prefix="/api/chatbot", tags=["Chatbot"])
app.include_router(appointments_router, prefix="/api/appointments", tags=["Appointments"])
# Register reminders router
app.include_router(reminders_router, prefix="/api/reminders", tags=["Reminders"])

# Start background reminder task
from reminders import start_reminder_background_task
start_reminder_background_task(app)
app.include_router(push_router, prefix="/api", tags=["Push Notifications"])
app.include_router(profile_router, prefix="/api/user", tags=["User Profile"])

app.include_router(hospitals_router, prefix="/api/hospitals", tags=["Hospitals"])
app.include_router(doctors_router, prefix="/api/doctors", tags=["Doctors"])
app.include_router(ml_router, prefix="/api/ml", tags=["ML Diagnosis"])

# Application startup
if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting MediGuide Backend Server...")
    print("📡 Server will be available at: http://localhost:8000")
    print("📚 API Documentation: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)