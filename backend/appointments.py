# appointments.py
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List
from db import db
from auth_utils import get_current_user

router = APIRouter()

class Appointment(BaseModel):
    doctor: str
    date: str
    time: str
    reason: str

@router.get("/appointments", response_model=List[Appointment])
async def get_appointments(current_user: dict = Depends(get_current_user)):
    appointments = await db.appointments.find({"user_email": current_user["email"]}).to_list(100)
    return appointments

@router.post("/appointments")
async def add_appointment(appointment: Appointment, current_user: dict = Depends(get_current_user)):
    appointment_dict = appointment.dict()
    appointment_dict["user_email"] = current_user["email"]
    await db.appointments.insert_one(appointment_dict)
    return {"msg": "Appointment added"}

@router.delete("/appointments/{appointment_id}")
async def delete_appointment(appointment_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.appointments.delete_one({"_id": appointment_id, "user_email": current_user["email"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"msg": "Appointment deleted"}
