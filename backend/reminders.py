
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from db import db
from auth_utils import get_current_user
import os
import asyncio
from datetime import datetime, timedelta
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from twilio.rest import Client as TwilioClient
from utils import send_email


router = APIRouter()
in_memory_reminders = {}

# --- FastAPI background reminder loop ---
def start_reminder_background_task(app):
    async def reminder_loop():
        while True:
            try:
                await check_and_send_reminders()
            except Exception as e:
                print(f"Reminder background task error: {e}")
            await asyncio.sleep(60)  # Run every 60 seconds

    @app.on_event("startup")
    async def start_reminder_task():
        asyncio.create_task(reminder_loop())

class Reminder(BaseModel):
    title: str
    time: str
    dosage: str = ""
    frequency: str = ""
    times: list = []
    startDate: str = ""
    endDate: str = ""
    notes: str = ""
    isActive: bool = True

class ReminderAction(BaseModel):
    reminderId: str
    action: str  # 'take', 'snooze', 'skip'
    snoozeMinutes: Optional[int] = 15

SENDGRID_API_KEY = os.getenv('SENDGRID_API_KEY')
TWILIO_ACCOUNT_SID = os.getenv('TWILIO_ACCOUNT_SID')
TWILIO_AUTH_TOKEN = os.getenv('TWILIO_AUTH_TOKEN')
TWILIO_PHONE_NUMBER = os.getenv('TWILIO_PHONE_NUMBER')

# Utility: Send SMS
async def send_sms(to_number, content):
    try:
        client = TwilioClient(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        client.messages.create(
            body=content,
            from_=TWILIO_PHONE_NUMBER,
            to=to_number
        )
    except Exception as e:
        print(f"Twilio error: {e}")

# Enhanced scheduler job: check for due reminders and send notifications
async def check_and_send_reminders():
    now = datetime.utcnow()
    next_minute = now + timedelta(minutes=1)
    
    # Find active reminders due in the next minute and not yet notified
    due_reminders = await db.reminders.find({
        'isActive': True,
        'user_email': {'$exists': True},
        'notified': {'$ne': True},
        '$or': [
            {'nextReminder': {'$lte': next_minute.isoformat()}},
            {'time': {'$lte': next_minute.isoformat()}}
        ]
    }).to_list(100)
    
    for reminder in due_reminders:
        user = await db.users.find_one({'email': reminder['user_email']})
        if not user:
            continue

        email = user['email']
        phone = user.get('phone_number')
        # Notification method: default to both if not set
        notify_method = reminder.get('notify_method', 'both')

        # Create detailed notification message
        subject = f"MediGuide Reminder: {reminder['title']}"
        content = f"""MediGuide Health Reminder

Medicine: {reminder['title']}
Dosage: {reminder.get('dosage', 'As prescribed')}
Time: {reminder.get('nextReminder', reminder['time'])}
Frequency: {reminder.get('frequency', 'Once daily')}

Notes: {reminder.get('notes', 'No additional notes')}

This is an automated reminder from your MediGuide health assistant.
Please take your medication as prescribed by your healthcare provider.

Stay healthy! 💊"""

    # notified = False
        errors = []
        # Send notifications based on user preference

        if notify_method in ['email', 'both'] and email:
            try:
                await send_email(email, subject, content)
                print(f"Email notification sent to {email} for {reminder['title']}")
                notified = True
            except Exception as e:
                print(f"Failed to send email to {email}: {e}")
                errors.append(f"email: {e}")

        if notify_method in ['sms', 'both'] and phone:
            try:
                await send_sms(phone, content)
                print(f"SMS notification sent to {phone} for {reminder['title']}")
                notified = True
            except Exception as e:
                print(f"Failed to send SMS to {phone}: {e}")
                errors.append(f"sms: {e}")

        # Schedule next reminder if recurring
        await schedule_next_reminder(reminder)
        print(f"Reminder {reminder['title']} processed and next scheduled")

# Schedule next reminder for recurring medications
async def schedule_next_reminder(reminder):
    if not reminder.get('times') or not reminder.get('frequency'):
        return
    
    now = datetime.utcnow()
    times = reminder['times']
    
    # Find next reminder time
    next_time = None
    for time_str in times:
        [hours, minutes] = time_str.split(':')
        reminder_time = now.replace(hour=int(hours), minute=int(minutes), second=0, microsecond=0)
        
        if reminder_time <= now:
            # Schedule for tomorrow
            reminder_time += timedelta(days=1)
        
        if next_time is None or reminder_time < next_time:
            next_time = reminder_time
    
    if next_time:
        # Update reminder with next reminder time and reset notified flag
        await db.reminders.update_one(
            {'_id': reminder['_id']},
            {'$set': {'nextReminder': next_time.isoformat(), 'notified': False}}
        )
        print(f"Next reminder scheduled for {reminder['title']} at {next_time}")



@router.get("/reminders", response_model=List[Reminder])
async def get_reminders(current_user: dict = Depends(get_current_user)):
    try:
        # Try MongoDB first
        reminders = await db.reminders.find({"user_email": current_user["email"]}).to_list(100)
        return reminders
    except Exception as e:
        print(f"MongoDB error, using in-memory storage: {e}")
        # Fallback to in-memory storage
        user_reminders = in_memory_reminders.get(current_user["email"], [])
        return user_reminders

@router.post("/reminders")
async def add_reminder(reminder: Reminder, current_user: dict = Depends(get_current_user)):
    try:
        reminder_dict = reminder.dict()
        reminder_dict["user_email"] = current_user["email"]
        reminder_dict["notified"] = False
        reminder_dict["created_at"] = datetime.utcnow().isoformat()
        reminder_dict["_id"] = str(datetime.utcnow().timestamp())  # Generate unique ID
        
        # Allow user to specify notification method, default to both
        if not reminder_dict.get('notify_method'):
            reminder_dict['notify_method'] = 'both'  # options: 'email', 'sms', 'both'
        
        try:
            # Try MongoDB first
            result = await db.reminders.insert_one(reminder_dict)
            print(f"Reminder saved to MongoDB: {result.inserted_id}")
        except Exception as e:
            print(f"MongoDB failed, using in-memory storage: {e}")
            # Fallback to in-memory storage
            if current_user["email"] not in in_memory_reminders:
                in_memory_reminders[current_user["email"]] = []
            in_memory_reminders[current_user["email"]].append(reminder_dict)
            print(f"Reminder saved to in-memory storage for {current_user['email']}")
        
        # Log the reminder creation for debugging
        print(f"Reminder created: {reminder_dict['title']} for {reminder_dict['user_email']} at {reminder_dict['time']} (notify: {reminder_dict['notify_method']})")

        return {
            "msg": "Reminder added successfully with notifications enabled",
            "reminder_id": reminder_dict["_id"],
            "reminder": reminder_dict
        }
    except Exception as e:
        print(f"Error creating reminder: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create reminder: {str(e)}")

@router.delete("/reminders/{reminder_id}")
async def delete_reminder(reminder_id: str, current_user: dict = Depends(get_current_user)):
    try:
        # Try MongoDB first
        result = await db.reminders.delete_one({"_id": reminder_id, "user_email": current_user["email"]})
        if result.deleted_count > 0:
            return {"msg": "Reminder deleted from MongoDB"}
    except Exception as e:
        print(f"MongoDB delete failed: {e}")
    
    # Fallback to in-memory storage
    if current_user["email"] in in_memory_reminders:
        in_memory_reminders[current_user["email"]] = [
            r for r in in_memory_reminders[current_user["email"]] 
            if r["_id"] != reminder_id
        ]
        return {"msg": "Reminder deleted from in-memory storage"}
    
    raise HTTPException(status_code=404, detail="Reminder not found")

@router.post("/reminders/mark-taken")
async def mark_reminder_taken(action: ReminderAction, current_user: dict = Depends(get_current_user)):
    reminder = await db.reminders.find_one({
        "_id": action.reminderId,
        "user_email": current_user["email"]
    })
    
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    
    # Mark as taken and schedule next reminder
    await db.reminders.update_one(
        {"_id": action.reminderId},
        {
            "$set": {
                "lastTaken": datetime.utcnow().isoformat(),
                "takenCount": reminder.get("takenCount", 0) + 1
            }
        }
    )
    
    # Schedule next reminder
    await schedule_next_reminder(reminder)
    
    return {"msg": "Reminder marked as taken", "nextReminder": reminder.get("nextReminder")}

@router.post("/reminders/snooze")
async def snooze_reminder(action: ReminderAction, current_user: dict = Depends(get_current_user)):
    reminder = await db.reminders.find_one({
        "_id": action.reminderId,
        "user_email": current_user["email"]
    })
    
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    
    # Calculate snooze time
    snooze_time = datetime.utcnow() + timedelta(minutes=action.snoozeMinutes)
    
    # Update next reminder time
    await db.reminders.update_one(
        {"_id": action.reminderId},
        {"$set": {"nextReminder": snooze_time.isoformat()}}
    )
    
    return {"msg": f"Reminder snoozed for {action.snoozeMinutes} minutes", "nextReminder": snooze_time.isoformat()}

@router.get("/reminders/check-due")
async def check_due_reminders(current_user: dict = Depends(get_current_user)):
    now = datetime.utcnow()
    next_minute = now + timedelta(minutes=1)
    
    due_reminders = await db.reminders.find({
        "user_email": current_user["email"],
        "isActive": True,
        "$or": [
            {"nextReminder": {"$lte": next_minute.isoformat()}},
            {"time": {"$lte": next_minute.isoformat()}}
        ]
    }).to_list(100)
    
    return due_reminders

@router.post("/reminders/sync")
async def sync_reminders(current_user: dict = Depends(get_current_user)):
    # Sync any pending reminders
    reminders = await db.reminders.find({
        "user_email": current_user["email"],
        "isActive": True
    }).to_list(100)
    
    return {"msg": f"Synced {len(reminders)} reminders", "count": len(reminders)}

# TEST ENDPOINT - No authentication required
@router.get("/test")
async def test_reminders():
    return {"msg": "Reminders router is working!", "timestamp": datetime.utcnow().isoformat()}
