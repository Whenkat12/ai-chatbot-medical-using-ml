# reminders.py
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List
from db import db
from auth_utils import get_current_user

router = APIRouter()

class Reminder(BaseModel):
    title: str
    time: str

@router.get("/reminders", response_model=List[Reminder])
async def get_reminders(current_user: dict = Depends(get_current_user)):
    reminders = await db.reminders.find({"user_email": current_user["email"]}).to_list(100)
    return reminders

@router.post("/reminders")
async def add_reminder(reminder: Reminder, current_user: dict = Depends(get_current_user)):
    reminder_dict = reminder.dict()
    reminder_dict["user_email"] = current_user["email"]
    await db.reminders.insert_one(reminder_dict)
    return {"msg": "Reminder added"}

@router.delete("/reminders/{reminder_id}")
async def delete_reminder(reminder_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.reminders.delete_one({"_id": reminder_id, "user_email": current_user["email"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Reminder not found")
    return {"msg": "Reminder deleted"}
