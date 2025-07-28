from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from joblib import load
import os

router = APIRouter()

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'ml_model.pkl')

# Load model and symptom list at startup
try:
    ml_bundle = load(MODEL_PATH)
    clf = ml_bundle['model']
    all_symptoms = ml_bundle['symptoms']
except Exception as e:
    clf = None
    all_symptoms = []
    print(f"[ML] Failed to load model: {e}")

class MLDiagnosisRequest(BaseModel):
    symptoms: list[str]

@router.post('/api/ml-diagnosis')
async def ml_diagnosis(req: MLDiagnosisRequest):
    if clf is None or not all_symptoms:
        raise HTTPException(status_code=500, detail='ML model not available')
    # Preprocess input
    input_symptoms = [s.strip().lower() for s in req.symptoms if isinstance(s, str)]
    # Map to canonical symptom names (case-insensitive match)
    canonical = [s for s in all_symptoms]
    input_vec = [1 if s.lower() in input_symptoms else 0 for s in canonical]
    if sum(input_vec) == 0:
        return {"prediction": None, "message": "No recognized symptoms provided."}
    try:
        pred = clf.predict([input_vec])[0]
        return {"prediction": pred}
    except Exception as e:
        print(f"[ML] Prediction error: {e}")
        raise HTTPException(status_code=500, detail='Prediction failed') 