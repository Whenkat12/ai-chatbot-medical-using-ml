# db.py
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")
client = AsyncIOMotorClient(MONGO_URI)
db = client["mediguide"]

def get_current_timestamp():
    """Get current timestamp in ISO format"""
    return datetime.utcnow().isoformat()
