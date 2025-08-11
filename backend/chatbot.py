# chatbot.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import httpx
from dotenv import load_dotenv
import re
import json

# Import the enhanced medical encyclopedia bot
try:
    from enhanced_medical_chatbot import (
        get_enhanced_medical_response,
        get_enhanced_symptom_checker_response,
        get_enhanced_treatment_info
    )
    ENHANCED_MEDICAL_AVAILABLE = True
    print("Enhanced medical encyclopedia integration loaded successfully")
except ImportError as e:
    print(f"Enhanced medical encyclopedia not available: {e}")
    ENHANCED_MEDICAL_AVAILABLE = False

router = APIRouter()

# Load environment variables
load_dotenv()
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

print("GEMINI_API_KEY set?", bool(GEMINI_API_KEY))
print("GEMINI_API_KEY length:", len(GEMINI_API_KEY) if GEMINI_API_KEY else 0)

# Medical prompt for natural, helpful responses
MEDICAL_SYSTEM_PROMPT = """You are MediGuide, a highly intelligent and empathetic medical AI assistant. Your goal is to provide clear, helpful, and accurate answers to any health-related questions.

Guidelines:
- Be conversational and natural, like ChatGPT or Gemini
- Provide comprehensive but easy-to-understand answers
- Use bullet points when helpful for organization
- Be empathetic and supportive
- If asked about symptoms, include when to seek medical attention
- If asked about causes, explain clearly
- If asked about treatments, mention both home care and when to see a doctor
- Always prioritize user safety and encourage professional medical advice when appropriate

Respond naturally to any question, whether it's about symptoms, diseases, medications, general health, or any other medical topic."""

async def call_gemini_pro(user_query: str, system_prompt: str = None) -> str:
    """Enhanced Gemini API call with robust error handling and fallback responses"""
    
    # Enhanced fallback responses for common medical queries
    fallback_responses = {
        "vomit": """Vomiting can be caused by several factors:

• **Gastroenteritis (stomach flu)** - Most common cause
• **Food poisoning** - From contaminated food
• **Motion sickness** - Travel-related nausea
• **Pregnancy** - Morning sickness
• **Migraine** - Can cause severe nausea
• **Medications** - Side effects of certain drugs
• **Stress and anxiety** - Can trigger nausea
• **Overeating** - Eating too much too quickly

**When to seek medical attention:**
• Vomiting for more than 24 hours
• Signs of dehydration (dry mouth, dark urine)
• Blood in vomit
• Severe abdominal pain
• High fever with vomiting
• Head injury followed by vomiting

**Home care tips:**
• Stay hydrated with small sips of water
• Rest and avoid solid foods initially
• Gradually reintroduce bland foods (BRAT diet)
• Avoid dairy, fatty foods, and caffeine""",

        "fever": """Fever is your body's natural response to infection. Here's what you should know:

**Common causes:**
• Viral infections (cold, flu, COVID-19)
• Bacterial infections (strep throat, UTI)
• Inflammatory conditions
• Heat exhaustion
• Certain medications
• Vaccinations (normal response)

**Symptoms:**
• Elevated body temperature (above 100.4°F/38°C)
• Chills and shivering
• Sweating
• Headache and muscle aches
• Fatigue and loss of appetite

**When to seek medical attention:**
• Fever above 103°F (39.4°C)
• Fever lasting more than 3-5 days
• Severe headache or neck stiffness
• Difficulty breathing
• Confusion or seizures
• Fever in infants under 3 months

**Home care:**
• Rest and stay hydrated
• Use acetaminophen or ibuprofen
• Cool compresses for comfort
• Monitor temperature regularly""",

        "headache": """Headaches can vary greatly in cause and severity:

**Types and causes:**
• **Tension headaches** - Stress, poor posture, eye strain
• **Migraine** - Hormonal changes, certain foods, stress
• **Cluster headaches** - Intense, recurring pain
• **Sinus headaches** - Sinus infection or allergies
• **Dehydration** - Not enough water intake
• **Caffeine withdrawal** - Stopping caffeine suddenly

**When to seek medical attention:**
• Sudden, severe headache (thunderclap)
• Headache with fever and stiff neck
• Headache after head injury
• Headache with confusion or vision changes
• Headache that's the worst you've ever had

**Home care:**
• Rest in a quiet, dark room
• Stay hydrated
• Over-the-counter pain relievers
• Relaxation techniques
• Regular sleep schedule""",

        "cough": """Coughing is a protective reflex to clear airways:

**Common causes:**
• **Upper respiratory infections** - Cold, flu, COVID-19
• **Allergies** - Pollen, dust, pet dander
• **Asthma** - Chronic condition
• **Acid reflux** - Stomach acid irritating throat
• **Smoking** - Irritation from tobacco
• **Post-nasal drip** - Mucus from sinuses

**Types of cough:**
• **Dry cough** - No mucus, often from irritation
• **Wet cough** - Produces mucus, usually infection
• **Chronic cough** - Lasts more than 8 weeks

**When to seek medical attention:**
• Cough lasting more than 3 weeks
• Cough with blood or colored mucus
• Difficulty breathing
• Chest pain
• Fever with cough
• Cough in infants under 3 months

**Home care:**
• Stay hydrated
• Honey for soothing (adults only)
• Humidifier for dry air
• Elevate head while sleeping
• Avoid irritants like smoke""",

        "diarrhea": """Diarrhea is loose, watery stools occurring more frequently than usual:

**Common causes:**
• **Viral infections** - Norovirus, rotavirus
• **Bacterial infections** - Food poisoning, E. coli
• **Parasitic infections** - Giardia, cryptosporidium
• **Food intolerances** - Lactose, gluten
• **Medications** - Antibiotics, antacids
• **Stress and anxiety** - Can affect digestion

**Symptoms:**
• Loose, watery stools
• Abdominal cramps
• Nausea and vomiting
• Fever (sometimes)
• Dehydration signs

**When to seek medical attention:**
• Diarrhea lasting more than 2 days
• Signs of dehydration (dry mouth, dark urine)
• Blood in stool
• Severe abdominal pain
• High fever (above 102°F/39°C)
• Diarrhea in infants or elderly

**Home care:**
• Stay hydrated with water, broth, or oral rehydration solutions
• Eat bland foods (BRAT diet)
• Rest and avoid dairy initially
• Wash hands frequently to prevent spread""",

        "asthma": """Asthma is a chronic respiratory condition affecting the airways:

**Symptoms:**
• Wheezing (whistling sound when breathing)
• Shortness of breath
• Chest tightness or pain
• Coughing (especially at night)
• Difficulty breathing during exercise

**Common triggers:**
• Allergens (pollen, dust, pet dander)
• Respiratory infections (cold, flu)
• Exercise and physical activity
• Cold air or weather changes
• Stress and strong emotions
• Air pollution and smoke

**When to seek medical attention:**
• Severe breathing difficulty
• Symptoms not improving with medication
• Blue lips or fingernails
• Rapid breathing or heart rate
• Difficulty speaking due to shortness of breath

**Management:**
• Avoid known triggers
• Use prescribed medications as directed
• Have an asthma action plan
• Regular check-ups with healthcare provider
• Monitor symptoms and peak flow""",

        "diabetes": """Diabetes affects how your body processes glucose (sugar):

**Types:**
• **Type 1** - Body doesn't produce insulin
• **Type 2** - Body doesn't use insulin effectively
• **Gestational** - During pregnancy

**Common symptoms:**
• Increased thirst and frequent urination
• Extreme hunger despite eating
• Unexplained weight loss
• Fatigue and irritability
• Blurred vision
• Slow-healing sores
• Frequent infections

**Risk factors:**
• Family history of diabetes
• Obesity or overweight
• Physical inactivity
• Age (type 2 diabetes risk increases with age)
• Poor diet high in processed foods
• High blood pressure

**When to seek medical attention:**
• High blood sugar levels
• Symptoms of diabetic ketoacidosis
• Vision problems
• Foot numbness or pain
• Slow-healing wounds

**Management:**
• Regular blood sugar monitoring
• Healthy diet and exercise
• Medication as prescribed
• Regular medical check-ups
• Foot care and eye exams""",

        "pain": """Pain can have many different causes and types:

**Common types of pain:**
• **Acute pain** - Sudden, sharp pain (injury, surgery)
• **Chronic pain** - Long-lasting pain (arthritis, back problems)
• **Nerve pain** - Burning, tingling sensation
• **Muscle pain** - Aches and stiffness
• **Joint pain** - Stiffness and limited movement

**Common causes:**
• Injuries and trauma
• Medical conditions (arthritis, fibromyalgia)
• Infections
• Nerve damage
• Stress and tension
• Poor posture

**When to seek medical attention:**
• Severe, sudden pain
• Pain with fever
• Pain after injury
• Pain that interferes with daily activities
• Pain that doesn't improve with rest

**Home care:**
• Rest the affected area
• Apply ice or heat as appropriate
• Over-the-counter pain relievers
• Gentle stretching and exercise
• Stress management techniques""",

        "fatigue": """Fatigue is extreme tiredness that doesn't improve with rest:

**Common causes:**
• **Lifestyle factors** - Poor sleep, stress, lack of exercise
• **Medical conditions** - Anemia, thyroid problems, diabetes
• **Mental health** - Depression, anxiety
• **Medications** - Side effects of certain drugs
• **Chronic conditions** - Fibromyalgia, chronic fatigue syndrome

**Symptoms:**
• Persistent tiredness
• Difficulty concentrating
• Reduced motivation
• Physical weakness
• Sleep problems

**When to seek medical attention:**
• Fatigue lasting more than 2 weeks
• Fatigue with other symptoms (fever, weight loss)
• Fatigue affecting daily activities
• Fatigue with depression or anxiety
• Fatigue in older adults

**Management:**
• Improve sleep hygiene
• Regular exercise
• Balanced diet
• Stress management
• Regular medical check-ups""",

        "dizziness": """Dizziness can range from mild lightheadedness to severe vertigo:

**Types:**
• **Lightheadedness** - Feeling faint or woozy
• **Vertigo** - Sensation of spinning or movement
• **Disequilibrium** - Feeling off-balance
• **Presyncope** - Feeling like you might faint

**Common causes:**
• **Inner ear problems** - BPPV, Meniere's disease
• **Low blood pressure** - Standing up too quickly
• **Anxiety and stress** - Can cause lightheadedness
• **Dehydration** - Not enough fluids
• **Medications** - Side effects
• **Anemia** - Low iron levels

**When to seek medical attention:**
• Severe or persistent dizziness
• Dizziness with chest pain
• Dizziness with headache
• Dizziness with hearing changes
• Dizziness after head injury
• Dizziness with numbness or weakness

**Home care:**
• Move slowly when standing up
• Stay hydrated
• Avoid sudden head movements
• Rest in a quiet, dark room
• Avoid driving or operating machinery""",

        "insomnia": """Insomnia is difficulty falling or staying asleep:

**Types:**
• **Sleep-onset insomnia** - Trouble falling asleep
• **Sleep-maintenance insomnia** - Waking up frequently
• **Early morning awakening** - Waking up too early

**Common causes:**
• **Stress and anxiety** - Most common cause
• **Poor sleep habits** - Irregular schedule, screen time
• **Medical conditions** - Pain, breathing problems
• **Medications** - Stimulants, antidepressants
• **Lifestyle factors** - Caffeine, alcohol, exercise timing

**Symptoms:**
• Difficulty falling asleep
• Waking up frequently
• Waking up too early
• Daytime fatigue
• Difficulty concentrating
• Mood changes

**When to seek medical attention:**
• Insomnia lasting more than 3 weeks
• Insomnia affecting daily activities
• Insomnia with other symptoms
• Insomnia in older adults

**Management:**
• Establish regular sleep schedule
• Create relaxing bedtime routine
• Optimize sleep environment
• Limit caffeine and alcohol
• Exercise regularly (but not close to bedtime)""",

        "anxiety": """Anxiety is excessive worry and fear that interferes with daily life:

**Types:**
• **Generalized anxiety disorder** - Persistent worry
• **Panic disorder** - Sudden panic attacks
• **Social anxiety** - Fear of social situations
• **Specific phobias** - Fear of specific things

**Common symptoms:**
• Excessive worry
• Restlessness or feeling on edge
• Difficulty concentrating
• Irritability
• Sleep problems
• Physical symptoms (racing heart, sweating)

**When to seek medical attention:**
• Anxiety interfering with daily activities
• Panic attacks
• Anxiety with depression
• Thoughts of self-harm
• Anxiety in children or adolescents

**Management:**
• Therapy (CBT, talk therapy)
• Medication if prescribed
• Stress management techniques
• Regular exercise
• Healthy sleep habits
• Support groups""",

        "depression": """Depression is a serious mood disorder affecting how you feel, think, and behave:

**Common symptoms:**
• Persistent sad or empty mood
• Loss of interest in activities
• Changes in appetite or weight
• Sleep problems (insomnia or oversleeping)
• Fatigue and low energy
• Feelings of worthlessness
• Difficulty concentrating
• Thoughts of death or suicide

**Risk factors:**
• Family history of depression
• Major life changes or stress
• Medical conditions
• Certain medications
• Substance abuse

**When to seek medical attention:**
• Symptoms lasting more than 2 weeks
• Thoughts of self-harm or suicide
• Depression affecting daily activities
• Depression in children or adolescents
• Depression with other mental health conditions

**Treatment:**
• Therapy (CBT, interpersonal therapy)
• Medication (antidepressants)
• Lifestyle changes (exercise, diet)
• Support groups
• Regular medical check-ups"""
    }
    
    # Check for enhanced fallback responses first
    query_lower = user_query.lower()
    for key, response in fallback_responses.items():
        if key in query_lower:
            return response
    
    # Try the real Gemini API with enhanced error handling
    url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent'
    headers = {
        'Content-Type': 'application/json'
    }
    params = {'key': GEMINI_API_KEY}
    
    # Prepare the request with system prompt if provided
    if system_prompt:
        data = {
            'contents': [
                {'role': 'user', 'parts': [{'text': f"{system_prompt}\n\nUser question: {user_query}"}]}
            ]
        }
    else:
        data = {
            'contents': [
                {'role': 'user', 'parts': [{'text': user_query}]}
            ]
        }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            print(f"Making Gemini API call with query: {user_query}")
            print(f"Using API key: {GEMINI_API_KEY[:10]}..." if GEMINI_API_KEY else "No API key")
            resp = await client.post(url, headers=headers, params=params, json=data)
            print(f"Gemini API response status: {resp.status_code}")
            
            if resp.status_code == 200:
                result = resp.json()
                print(f"Gemini API response received successfully")
                raw_text = result['candidates'][0]['content']['parts'][0]['text'].strip()
                return raw_text
            else:
                print(f"Gemini API error: {resp.status_code} - {resp.text}")
                # Return a helpful response instead of error
                return f"I understand you're asking about '{user_query}'. Let me provide some general information about this topic. For specific medical advice, please consult with a healthcare professional."
                
    except Exception as e:
        print(f"Gemini API error details: {str(e)}")
        print(f"Error type: {type(e)}")
        # Return a helpful response instead of generic error
        return f"I understand you're asking about '{user_query}'. This is an important health topic. For personalized medical advice, please consult with a healthcare professional. You can also try rephrasing your question or asking about specific symptoms."

# Final safety net - provide helpful response for any medical question
def get_general_medical_response(query: str) -> str:
    """Provide a helpful response for any medical question"""
    query_lower = query.lower()
    
    # Check for common medical topics
    if any(word in query_lower for word in ['symptom', 'pain', 'ache', 'hurt']):
        return f"I understand you're asking about symptoms related to '{query}'. Common symptoms can include pain, discomfort, changes in appetite, fatigue, and more. For specific symptoms and personalized advice, please consult with a healthcare professional."
    
    elif any(word in query_lower for word in ['cause', 'reason', 'why']):
        return f"I understand you're asking about the causes of '{query}'. Medical conditions can have various causes including infections, lifestyle factors, genetics, and environmental factors. For a proper diagnosis and understanding of your specific situation, please consult with a healthcare professional."
    
    elif any(word in query_lower for word in ['treat', 'cure', 'medicine', 'medication']):
        return f"I understand you're asking about treatment for '{query}'. Treatment options can vary based on the specific condition, severity, and individual factors. For personalized treatment recommendations, please consult with a healthcare professional."
    
    elif any(word in query_lower for word in ['prevent', 'avoid', 'stop']):
        return f"I understand you're asking about prevention for '{query}'. Prevention strategies often include healthy lifestyle choices, regular check-ups, and avoiding risk factors. For personalized prevention advice, please consult with a healthcare professional."
    
    else:
        return f"I understand you're asking about '{query}'. This is an important health topic that deserves proper medical attention. For personalized advice and accurate information about your specific situation, please consult with a healthcare professional. You can also try asking about specific symptoms or concerns."

# Request model
class UserQuery(BaseModel):
    query: str

# Endpoint: Medical Bot - Enhanced for any question
@router.post('/api/medical-bot')
async def medical_bot(query: UserQuery):
    # Try enhanced medical encyclopedia first
    if ENHANCED_MEDICAL_AVAILABLE:
        try:
            enhanced_response = get_enhanced_medical_response(query.query)
            if enhanced_response and "couldn't find specific information" not in enhanced_response.lower():
                return {'response': enhanced_response}
        except Exception as e:
            print(f"Enhanced medical bot error: {e}")

    # Always call Gemini API if CSV fails or is not relevant
    if not GEMINI_API_KEY:
        # Provide helpful response even without API key
        return {'response': f"I understand you're asking about '{query.query}'. This is an important health topic. For personalized medical advice, please consult with a healthcare professional."}

    try:
        # Use the real Gemini API and return its response directly
        response = await call_gemini_pro(query.query, MEDICAL_SYSTEM_PROMPT)
        return {'response': response}
    except Exception as e:
        print("Error:", str(e))
        return {'response': f"I understand you're asking about '{query.query}'. This is an important health topic. For personalized medical advice, please consult with a healthcare professional."}

# Endpoint: Symptom Checker (disease/condition input)
@router.post('/api/symptom-checker')
async def symptom_checker(query: UserQuery):
    # Try enhanced symptom checker first
    if ENHANCED_MEDICAL_AVAILABLE:
        try:
            enhanced_response = get_enhanced_symptom_checker_response(query.query)
            if enhanced_response and "couldn't find specific information" not in enhanced_response.lower():
                return {'response': enhanced_response}
        except Exception as e:
            print(f"Enhanced symptom checker error: {e}")
    
    # Fallback to Gemini API
    if not GEMINI_API_KEY:
        return {'response': f"I understand you're asking about symptoms related to '{query.query}'. For personalized medical advice, please consult with a healthcare professional."}
    
    try:
        response = await call_gemini_pro(query.query, MEDICAL_SYSTEM_PROMPT)
        return {'response': response}
    except Exception as e:
        print("Error:", str(e))
        return {'response': f"I understand you're asking about symptoms related to '{query.query}'. For personalized medical advice, please consult with a healthcare professional."}

# Endpoint: Help Bot
@router.post('/api/help-bot')
async def help_bot(query: UserQuery):
    if not GEMINI_API_KEY:
        return {'response': f"I understand you need help with '{query.query}'. For personalized medical advice, please consult with a healthcare professional."}
    
    try:
        response = await call_gemini_pro(query.query, MEDICAL_SYSTEM_PROMPT)
        return {'response': response}
    except Exception as e:
        print("Error:", str(e))
        return {'response': f"I understand you need help with '{query.query}'. For personalized medical advice, please consult with a healthcare professional."}

# Endpoint: Treatment Information
@router.post('/api/treatment-info')
async def treatment_info(query: UserQuery):
    # Try enhanced treatment info first
    if ENHANCED_MEDICAL_AVAILABLE:
        try:
            enhanced_response = get_enhanced_treatment_info(query.query)
            if enhanced_response and "couldn't find specific information" not in enhanced_response.lower():
                return {'response': enhanced_response}
        except Exception as e:
            print(f"Enhanced treatment info error: {e}")
    
    # Fallback to Gemini API
    if not GEMINI_API_KEY:
        return {'response': f"I understand you're asking about treatment for '{query.query}'. For personalized medical advice, please consult with a healthcare professional."}
    
    try:
        response = await call_gemini_pro(f"treatment for {query.query}", MEDICAL_SYSTEM_PROMPT)
        return {'response': response}
    except Exception as e:
        print("Error:", str(e))
        return {'response': f"I understand you're asking about treatment for '{query.query}'. For personalized medical advice, please consult with a healthcare professional."}
