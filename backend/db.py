# db.py
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from datetime import datetime
import os

# Load environment variables
load_dotenv()

# MongoDB URI with fallback
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

# Initialize MongoDB client
client = AsyncIOMotorClient(MONGO_URI)

# Access database
db = client["mediguide"]

# Optional: Expose useful collections
users_collection = db["users"]
appointments_collection = db["appointments"]
reminders_collection = db["reminders"]
doctors_collection = db["doctors"]
hospitals_collection = db["hospitals"]
user_profiles_collection = db["user_profiles"]
push_subscriptions_collection = db["push_subscriptions"]


def get_current_timestamp():
    """Return current UTC timestamp as ISO string."""
    return datetime.utcnow().isoformat()

def get_database():
    """Return the connected MongoDB database instance."""
    return db
