# doctors.py
from fastapi import APIRouter, Depends
from typing import List
from pydantic import BaseModel
from auth_utils import get_current_user

router = APIRouter()

class Doctor(BaseModel):
    id: int
    name: str
    specialty: str
    country: str
    flag: str

# Mock doctor data
DOCTORS = [
    {"id": 1, "name": "Dr. Alice Smith", "specialty": "Cardiologist", "country": "India", "flag": "🇮🇳"},
    {"id": 2, "name": "Dr. John Doe", "specialty": "Dermatologist", "country": "United States", "flag": "🇺🇸"},
    {"id": 3, "name": "Dr. Maria Garcia", "specialty": "Pediatrician", "country": "Spain", "flag": "🇪🇸"},
    {"id": 4, "name": "Dr. Chen Wei", "specialty": "Neurologist", "country": "China", "flag": "🇨🇳"},
    {"id": 5, "name": "Dr. Priya Patel", "specialty": "General Physician", "country": "India", "flag": "🇮🇳"},
]

@router.get("/doctors", response_model=List[Doctor])
async def get_doctors(current_user: dict = Depends(get_current_user)):
    user_country = current_user.get("country", "")
    if user_country:
        filtered = [doc for doc in DOCTORS if doc["country"].lower() == user_country.lower()]
        return filtered
    return DOCTORS
