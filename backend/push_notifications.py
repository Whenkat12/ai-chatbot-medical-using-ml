# Push Notifications Backend
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from typing import Dict, Any
from db import db
from auth_utils import get_current_user
import os
from webpush import WebPushException, WebPushError
from pywebpush import webpush, WebPushException
import json
from datetime import datetime

router = APIRouter()

# VAPID keys for push notifications
VAPID_PRIVATE_KEY = os.getenv('VAPID_PRIVATE_KEY', 'YOUR_VAPID_PRIVATE_KEY')
VAPID_PUBLIC_KEY = os.getenv('VAPID_PUBLIC_KEY', 'BEl62iUYgUivxIkv69yViEuiBIa1HlVzPCLV6HC2a2BpJvXgsw8UabX8eqdDOrAch6mLVWCr8T4MQZ2MMmYxVQ')
VAPID_EMAIL = os.getenv('VAPID_EMAIL', 'noreply@mediguide.com')

class PushSubscription(BaseModel):
    subscription: Dict[str, Any]
    userId: str

class PushNotification(BaseModel):
    title: str
    body: str
    icon: str = "/favicon.ico"
    badge: str = "/favicon.ico"
    tag: str = "mediguide-reminder"
    data: Dict[str, Any] = {}
    actions: list = []

# Send push notification to a specific subscription
async def send_push_notification(subscription_info, notification_data):
    try:
        # Prepare notification payload
        payload = {
            "title": notification_data.get("title", "MediGuide Reminder"),
            "body": notification_data.get("body", "Time for your medication!"),
            "icon": notification_data.get("icon", "/favicon.ico"),
            "badge": notification_data.get("badge", "/favicon.ico"),
            "tag": notification_data.get("tag", "mediguide-reminder"),
            "data": notification_data.get("data", {}),
            "actions": notification_data.get("actions", [
                {
                    "action": "take",
                    "title": "Take Now"
                },
                {
                    "action": "snooze", 
                    "title": "Snooze 15min"
                }
            ])
        }

        # Send push notification
        response = webpush(
            subscription_info=subscription_info,
            data=json.dumps(payload),
            vapid_private_key=VAPID_PRIVATE_KEY,
            vapid_claims={
                "sub": f"mailto:{VAPID_EMAIL}",
                "aud": "https://fcm.googleapis.com"
            }
        )
        
        print(f"Push notification sent successfully: {response.status_code}")
        return True
        
    except WebPushException as e:
        print(f"WebPush error: {e}")
        if e.response and e.response.status_code == 410:
            # Subscription is no longer valid, remove it
            await db.push_subscriptions.delete_one({"subscription": subscription_info})
            print("Invalid subscription removed")
        return False
    except Exception as e:
        print(f"Push notification error: {e}")
        return False

# Send push notification to all users
async def send_push_to_all_users(notification_data):
    try:
        # Get all push subscriptions
        subscriptions = await db.push_subscriptions.find({}).to_list(1000)
        
        success_count = 0
        for sub in subscriptions:
            if await send_push_notification(sub["subscription"], notification_data):
                success_count += 1
        
        print(f"Push notifications sent to {success_count}/{len(subscriptions)} users")
        return success_count
        
    except Exception as e:
        print(f"Error sending push to all users: {e}")
        return 0

# Send push notification to specific user
async def send_push_to_user(user_email, notification_data):
    try:
        # Get user's push subscription
        subscription = await db.push_subscriptions.find_one({"user_email": user_email})
        
        if subscription:
            success = await send_push_notification(subscription["subscription"], notification_data)
            if success:
                print(f"Push notification sent to {user_email}")
                return True
            else:
                print(f"Failed to send push notification to {user_email}")
                return False
        else:
            print(f"No push subscription found for {user_email}")
            return False
            
    except Exception as e:
        print(f"Error sending push to user {user_email}: {e}")
        return False

@router.post("/push/subscribe")
async def subscribe_to_push(subscription: PushSubscription, current_user: dict = Depends(get_current_user)):
    try:
        # Store subscription in database
        subscription_data = {
            "user_email": current_user["email"],
            "subscription": subscription.subscription,
            "created_at": datetime.utcnow().isoformat()
        }
        
        # Check if subscription already exists
        existing = await db.push_subscriptions.find_one({"user_email": current_user["email"]})
        
        if existing:
            # Update existing subscription
            await db.push_subscriptions.update_one(
                {"user_email": current_user["email"]},
                {"$set": subscription_data}
            )
            print(f"Updated push subscription for {current_user['email']}")
        else:
            # Create new subscription
            await db.push_subscriptions.insert_one(subscription_data)
            print(f"Created new push subscription for {current_user['email']}")
        
        return {"msg": "Push subscription saved successfully"}
        
    except Exception as e:
        print(f"Error saving push subscription: {e}")
        raise HTTPException(status_code=500, detail="Failed to save push subscription")

@router.post("/push/send-test")
async def send_test_push_notification(request: Request, current_user: dict = Depends(get_current_user)):
    try:
        data = await request.json()
        
        notification_data = {
            "title": data.get("title", "MediGuide Test"),
            "body": data.get("body", "This is a test push notification!"),
            "icon": data.get("icon", "/favicon.ico"),
            "tag": "test-notification"
        }
        
        success = await send_push_to_user(current_user["email"], notification_data)
        
        if success:
            return {"msg": "Test push notification sent successfully"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send test push notification")
            
    except Exception as e:
        print(f"Error sending test push notification: {e}")
        raise HTTPException(status_code=500, detail="Failed to send test push notification")

@router.post("/push/send-reminder")
async def send_reminder_push_notification(request: Request, current_user: dict = Depends(get_current_user)):
    try:
        data = await request.json()
        
        notification_data = {
            "title": f"MediGuide: {data.get('medicineName', 'Medication Reminder')}",
            "body": f"Time to take {data.get('medicineName', 'your medication')}: {data.get('dosage', 'As prescribed')}",
            "icon": "/favicon.ico",
            "tag": "mediguide-reminder",
            "data": {
                "reminderId": data.get("reminderId"),
                "medicineName": data.get("medicineName"),
                "dosage": data.get("dosage"),
                "notes": data.get("notes", "")
            },
            "actions": [
                {
                    "action": "take",
                    "title": "Take Now"
                },
                {
                    "action": "snooze",
                    "title": "Snooze 15min"
                }
            ]
        }
        
        success = await send_push_to_user(current_user["email"], notification_data)
        
        if success:
            return {"msg": "Reminder push notification sent successfully"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send reminder push notification")
            
    except Exception as e:
        print(f"Error sending reminder push notification: {e}")
        raise HTTPException(status_code=500, detail="Failed to send reminder push notification")

@router.get("/push/status")
async def get_push_status(current_user: dict = Depends(get_current_user)):
    try:
        subscription = await db.push_subscriptions.find_one({"user_email": current_user["email"]})
        
        return {
            "hasSubscription": subscription is not None,
            "subscriptionDate": subscription["created_at"] if subscription else None,
            "vapidPublicKey": VAPID_PUBLIC_KEY
        }
        
    except Exception as e:
        print(f"Error getting push status: {e}")
        raise HTTPException(status_code=500, detail="Failed to get push status") 