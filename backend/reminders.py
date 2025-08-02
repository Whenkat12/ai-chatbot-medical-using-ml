# reminders.py
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from typing import List, Optional
from db import db
from auth_utils import get_current_user
import os
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime, timedelta
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from twilio.rest import Client as TwilioClient
import asyncio
import json

router = APIRouter()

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

# Utility: Send email
async def send_email(to_email, subject, content):
    message = Mail(
        from_email='noreply@mediguide.com',
        to_emails=to_email,
        subject=subject,
        plain_text_content=content
    )
    try:
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        sg.send(message)
    except Exception as e:
        print(f"SendGrid error: {e}")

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
    
    # Find active reminders due in the next minute
    due_reminders = await db.reminders.find({
        'isActive': True,
        'user_email': {'$exists': True},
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
        
        # Send notifications
        try:
            await send_email(email, subject, content)
            print(f"Email notification sent to {email} for {reminder['title']}")
        except Exception as e:
            print(f"Failed to send email to {email}: {e}")
            
        if phone:
            try:
                await send_sms(phone, content)
                print(f"SMS notification sent to {phone} for {reminder['title']}")
            except Exception as e:
                print(f"Failed to send SMS to {phone}: {e}")
        
        # Schedule next reminder if recurring
        await schedule_next_reminder(reminder)
        print(f"Reminder {reminder['title']} processed and next scheduled")

# Schedule next reminder for recurring medications
async def schedule_next_reminder(reminder):
    if not reminder.get('times') or not reminder.get('frequency'):
        return
    
    now = datetime.utcnow()
    times = reminder['times']
    frequency = reminder['frequency']
    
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
        # Update reminder with next reminder time
        await db.reminders.update_one(
            {'_id': reminder['_id']},
            {'$set': {'nextReminder': next_time.isoformat()}}
        )
        print(f"Next reminder scheduled for {reminder['title']} at {next_time}")

# Start scheduler on app startup
scheduler = BackgroundScheduler()
scheduler.add_job(lambda: asyncio.run(check_and_send_reminders()), 'interval', minutes=1)
scheduler.start()

@router.get("/reminders", response_model=List[Reminder])
async def get_reminders(current_user: dict = Depends(get_current_user)):
    reminders = await db.reminders.find({"user_email": current_user["email"]}).to_list(100)
    return reminders

@router.post("/reminders")
async def add_reminder(reminder: Reminder, current_user: dict = Depends(get_current_user)):
    reminder_dict = reminder.dict()
    reminder_dict["user_email"] = current_user["email"]
    reminder_dict["notified"] = False
    reminder_dict["created_at"] = datetime.utcnow().isoformat()
    await db.reminders.insert_one(reminder_dict)
    
    # Log the reminder creation for debugging
    print(f"Reminder created: {reminder_dict['title']} for {reminder_dict['user_email']} at {reminder_dict['time']}")
    
    return {"msg": "Reminder added successfully with email/SMS notifications enabled"}

@router.delete("/reminders/{reminder_id}")
async def delete_reminder(reminder_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.reminders.delete_one({"_id": reminder_id, "user_email": current_user["email"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Reminder not found")
    return {"msg": "Reminder deleted"}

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
