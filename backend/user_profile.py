# User Profile Management Backend
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from db import db
from auth_utils import get_current_user
from datetime import datetime
import os

router = APIRouter()

class UserProfile(BaseModel):
    full_name: str
    email: str
    phone_number: Optional[str] = ""
    date_of_birth: Optional[str] = ""
    address: Optional[str] = ""
    emergency_contact_name: Optional[str] = ""
    emergency_contact_phone: Optional[str] = ""
    blood_type: Optional[str] = ""
    insurance_provider: Optional[str] = ""
    medical_conditions: Optional[str] = ""
    allergies: Optional[str] = ""
    medications: Optional[str] = ""

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    date_of_birth: Optional[str] = None
    address: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    blood_type: Optional[str] = None
    insurance_provider: Optional[str] = None
    medical_conditions: Optional[str] = None
    allergies: Optional[str] = None
    medications: Optional[str] = None

@router.get("/profile")
async def get_user_profile(current_user: dict = Depends(get_current_user)):
    """Get current user's profile"""
    try:
        # Get user profile from database
        profile = await db.user_profiles.find_one({"user_email": current_user["email"]})
        
        if not profile:
            # Create default profile for new user
            default_profile = {
                "user_email": current_user["email"],
                "full_name": current_user.get("username", ""),
                "email": current_user["email"],
                "phone_number": "",
                "date_of_birth": "",
                "address": "",
                "emergency_contact_name": "",
                "emergency_contact_phone": "",
                "blood_type": "",
                "insurance_provider": "",
                "medical_conditions": "",
                "allergies": "",
                "medications": "",
                "created_at": datetime.utcnow().isoformat(),
                "updated_at": datetime.utcnow().isoformat()
            }
            await db.user_profiles.insert_one(default_profile)
            profile = default_profile
        
        return {
            "success": True,
            "profile": profile
        }
        
    except Exception as e:
        print(f"Error getting user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to get user profile")

@router.put("/profile")
async def update_user_profile(
    profile_update: UserProfileUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update user profile"""
    try:
        # Prepare update data (only include non-None values)
        update_data = {}
        for field, value in profile_update.dict().items():
            if value is not None:
                update_data[field] = value
        
        update_data["updated_at"] = datetime.utcnow().isoformat()
        
        # Update profile in database
        result = await db.user_profiles.update_one(
            {"user_email": current_user["email"]},
            {"$set": update_data},
            upsert=True
        )
        
        if result.modified_count > 0 or result.upserted_id:
            return {
                "success": True,
                "message": "Profile updated successfully"
            }
        else:
            raise HTTPException(status_code=400, detail="Failed to update profile")
            
    except Exception as e:
        print(f"Error updating user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to update profile")

@router.delete("/profile")
async def delete_user_profile(current_user: dict = Depends(get_current_user)):
    """Delete user profile (for account deletion)"""
    try:
        result = await db.user_profiles.delete_one({"user_email": current_user["email"]})
        
        if result.deleted_count > 0:
            return {
                "success": True,
                "message": "Profile deleted successfully"
            }
        else:
            raise HTTPException(status_code=404, detail="Profile not found")
            
    except Exception as e:
        print(f"Error deleting user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete profile") 