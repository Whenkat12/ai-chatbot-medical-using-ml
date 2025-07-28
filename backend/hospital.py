# hospitals.py
from fastapi import APIRouter, Depends, Query
from db import db
from auth_utils import get_current_user

router = APIRouter()

@router.get("/hospitals/nearby")
async def get_nearby_hospitals(location: str = Query(...), current_user: dict = Depends(get_current_user)):
    # In real world, you'd use a geo API or DB. Here, return dummy data.
    return [
        {"name": "City Hospital", "address": f"{location} Main St", "rating": 4.5},
        {"name": "Health Clinic", "address": f"{location} 2nd Ave", "rating": 4.2}
    ]