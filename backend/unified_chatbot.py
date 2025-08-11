# unified_chatbot.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import httpx
from dotenv import load_dotenv
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List, Dict

router = APIRouter()

# Load environment variables
load_dotenv()
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

# Medical prompt
MEDICAL_SYSTEM_PROMPT = """You are MediGuide, a highly intelligent and empathetic medical AI assistant. Provide clear, helpful, and accurate answers to health-related questions. Always prioritize user safety and encourage professional medical advice when appropriate."""

class UnifiedMedicalBot:
    def __init__(self, dataset_path: str = "../../complete_medical_encyclopedia_dataset.csv"):
        self.dataset_path = dataset_path
        self.medical_data = None
        self.vectorizer = None
        self.tfidf_matrix = None
        self.load_medical_data()
        
    def load_medical_data(self):
        """Load and preprocess the medical encyclopedia dataset"""
        try:
            print("Loading medical encyclopedia dataset...")
            self.medical_data = pd.read_csv(self.dataset_path)
            self.medical_data = self.medical_data.dropna(subset=['Disease/Condition'])
            
            # Create combined text for searching
            self.medical_data['combined_text'] = self.medical_data.apply(
                lambda row: ' '.join([
                    str(row.get('Disease/Condition', '')) if pd.notna(row.get('Disease/Condition')) else '',
                    str(row.get('Definition', '')) if pd.notna(row.get('Definition')) else '',
                    str(row.get('Symptoms', '')) if pd.notna(row.get('Symptoms')) else '',
                    str(row.get('Treatment Detail', '')) if pd.notna(row.get('Treatment Detail')) else '',
                    str(row.get('Medication', '')) if pd.notna(row.get('Medication')) else ''
                ]), axis=1
            )
            
            # Initialize TF-IDF vectorizer
            self.vectorizer = TfidfVectorizer(max_features=5000, stop_words='english', ngram_range=(1, 2), min_df=2)
            self.tfidf_matrix = self.vectorizer.fit_transform(self.medical_data['combined_text'])
            
            print(f"Loaded {len(self.medical_data)} medical entries")
            
        except Exception as e:
            print(f"Error loading medical data: {e}")
            self.medical_data = None
            self.vectorizer = None
            self.tfidf_matrix = None
    
    def search_medical_info(self, query: str, top_k: int = 3) -> List[Dict]:
        """Search for medical information based on user query"""
        if self.medical_data is None or self.vectorizer is None:
            return []
        
        try:
            query_vector = self.vectorizer.transform([query])
            similarity_scores = cosine_similarity(query_vector, self.tfidf_matrix).flatten()
            top_indices = similarity_scores.argsort()[-top_k:][::-1]
            
            results = []
            for idx in top_indices:
                if similarity_scores[idx] > 0.1:
                    row = self.medical_data.iloc[idx]
                    results.append({
                        'disease_condition': row.get('Disease/Condition', ''),
                        'definition': row.get('Definition', ''),
                        'symptoms': row.get('Symptoms', ''),
                        'treatment_detail': row.get('Treatment Detail', ''),
                        'medication': row.get('Medication', ''),
                        'similarity_score': float(similarity_scores[idx])
                    })
            
            return results
            
        except Exception as e:
            print(f"Error searching medical info: {e}")
            return []
    
    def format_medical_response(self, results: List[Dict]) -> str:
        """Format medical search results into a readable response"""
        if not results:
            return "I couldn't find specific information about that in my medical database. Please consult with a healthcare professional for personalized medical advice."
        
        response_parts = []
        
        for i, result in enumerate(results[:2]):
            disease = result['disease_condition']
            definition = result['definition']
            symptoms = result['symptoms']
            treatment = result['treatment_detail']
            medication = result['medication']
            
            response_parts.append(f"**{disease}**")
            
            if definition and pd.notna(definition) and str(definition).strip():
                response_parts.append(f"**Definition:** {definition}")
            
            if symptoms and pd.notna(symptoms) and str(symptoms).strip():
                response_parts.append(f"**Common Symptoms:** {symptoms}")
            
            if treatment and pd.notna(treatment) and str(treatment).strip():
                response_parts.append(f"**Treatment:** {treatment}")
            
            if medication and pd.notna(medication) and str(medication).strip():
                response_parts.append(f"**Medications:** {medication}")
            
            if i < len(results) - 1:
                response_parts.append("---")
        
        response_parts.append("\n**Important:** This information is for educational purposes only. Please consult with a healthcare professional for personalized medical advice and treatment.")
        
        return "\n\n".join(response_parts)
    
    def get_medical_response(self, query: str) -> str:
        """Get a comprehensive medical response based on the encyclopedia data"""
        results = self.search_medical_info(query)
        
        if results:
            return self.format_medical_response(results)
        else:
            return f"I understand you're asking about '{query}'. While I couldn't find specific information about this in my medical database, it's important to consult with a healthcare professional for personalized medical advice."
    
    def get_symptom_checker_response(self, symptoms: str) -> str:
        """Enhanced symptom checker using the medical encyclopedia"""
        results = self.search_medical_info(symptoms, top_k=5)
        
        if results:
            response_parts = ["Based on the symptoms you mentioned, here are some conditions that might be relevant:"]
            
            for result in results[:3]:
                disease = result['disease_condition']
                symptoms_info = result['symptoms']
                
                response_parts.append(f"**{disease}**")
                if symptoms_info and pd.notna(symptoms_info) and str(symptoms_info).strip():
                    response_parts.append(f"Symptoms: {symptoms_info}")
                response_parts.append("")
            
            response_parts.append("**Important:** This is not a diagnosis. Please consult with a healthcare professional for proper evaluation and treatment.")
            
            return "\n".join(response_parts)
        else:
            return f"I understand you're experiencing symptoms related to '{symptoms}'. For proper evaluation and diagnosis, please consult with a healthcare professional."
    
    def get_treatment_info(self, condition: str) -> str:
        """Get treatment information for a specific condition"""
        results = self.search_medical_info(condition, top_k=3)
        
        if results:
            response_parts = [f"Treatment information for **{condition}**:\n"]
            
            for result in results:
                disease = result['disease_condition']
                treatment_detail = result['treatment_detail']
                medication = result['medication']
                
                response_parts.append(f"**{disease}**")
                
                if treatment_detail and pd.notna(treatment_detail) and str(treatment_detail).strip():
                    response_parts.append(f"Treatment Details: {treatment_detail}")
                
                if medication and pd.notna(medication) and str(medication).strip():
                    response_parts.append(f"Medications: {medication}")
                
                response_parts.append("")
            
            response_parts.append("**Important:** Treatment should be prescribed by a healthcare professional based on your specific condition and medical history.")
            
            return "\n".join(response_parts)
        else:
            return f"I couldn't find specific treatment information for '{condition}'. Please consult with a healthcare professional for personalized treatment recommendations."

# Create a global instance
medical_bot = UnifiedMedicalBot()

async def call_gemini_pro(user_query: str, system_prompt: str = None) -> str:
    """Gemini API call with error handling"""
    if not GEMINI_API_KEY:
        return f"I understand you're asking about '{user_query}'. For personalized medical advice, please consult with a healthcare professional."

    # Always include top CSV context if available
    csv_context = ""
    if hasattr(medical_bot, "search_medical_info"):
        results = medical_bot.search_medical_info(user_query, top_k=1)
        if results:
            # Use the same formatting as format_medical_response but for a single result
            r = results[0]
            csv_context = "\nRelevant medical data from encyclopedia:\n"
            csv_context += f"Disease/Condition: {r.get('disease_condition', '')}\n"
            if r.get('definition', ''):
                csv_context += f"Definition: {r.get('definition', '')}\n"
            if r.get('symptoms', ''):
                csv_context += f"Symptoms: {r.get('symptoms', '')}\n"
            if r.get('treatment_detail', ''):
                csv_context += f"Treatment: {r.get('treatment_detail', '')}\n"
            if r.get('medication', ''):
                csv_context += f"Medications: {r.get('medication', '')}\n"

    url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent'
    headers = {'Content-Type': 'application/json'}
    params = {'key': GEMINI_API_KEY}

    # Compose prompt with system prompt, CSV context, and user question
    prompt = ""
    if system_prompt:
        prompt += system_prompt + "\n\n"
    if csv_context:
        prompt += csv_context + "\n"
    prompt += f"User question: {user_query}"

    data = {'contents': [{'role': 'user', 'parts': [{'text': prompt}]}]}

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(url, headers=headers, params=params, json=data)
            if resp.status_code == 200:
                result = resp.json()
                return result['candidates'][0]['content']['parts'][0]['text'].strip()
            else:
                return f"I understand you're asking about '{user_query}'. For specific medical advice, please consult with a healthcare professional."
    except Exception as e:
        print(f"Gemini API error: {e}")
        return f"I understand you're asking about '{user_query}'. For personalized medical advice, please consult with a healthcare professional."

# Request model
class UserQuery(BaseModel):
    query: str

# Endpoint: Medical Bot
@router.post('/api/medical-bot')
async def medical_bot_endpoint(query: UserQuery):
    # Try enhanced medical encyclopedia first
    try:
        enhanced_response = medical_bot.get_medical_response(query.query)
        if enhanced_response and "couldn't find specific information" not in enhanced_response.lower():
            return {'response': enhanced_response}
    except Exception as e:
        print(f"Enhanced medical bot error: {e}")
    
    # Fallback to Gemini API
    response = await call_gemini_pro(query.query, MEDICAL_SYSTEM_PROMPT)
    return {'response': response}

# Endpoint: Symptom Checker
@router.post('/api/symptom-checker')
async def symptom_checker_endpoint(query: UserQuery):
    # Try enhanced symptom checker first
    try:
        enhanced_response = medical_bot.get_symptom_checker_response(query.query)
        if enhanced_response and "couldn't find specific information" not in enhanced_response.lower():
            return {'response': enhanced_response}
    except Exception as e:
        print(f"Enhanced symptom checker error: {e}")
    
    # Fallback to Gemini API
    response = await call_gemini_pro(query.query, MEDICAL_SYSTEM_PROMPT)
    return {'response': response}

# Endpoint: Treatment Information
@router.post('/api/treatment-info')
async def treatment_info_endpoint(query: UserQuery):
    # Try enhanced treatment info first
    try:
        enhanced_response = medical_bot.get_treatment_info(query.query)
        if enhanced_response and "couldn't find specific information" not in enhanced_response.lower():
            return {'response': enhanced_response}
    except Exception as e:
        print(f"Enhanced treatment info error: {e}")
    
    # Fallback to Gemini API
    response = await call_gemini_pro(f"treatment for {query.query}", MEDICAL_SYSTEM_PROMPT)
    return {'response': response}

# Endpoint: Help Bot
@router.post('/api/help-bot')
async def help_bot_endpoint(query: UserQuery):
    response = await call_gemini_pro(query.query, MEDICAL_SYSTEM_PROMPT)
    return {'response': response} 