# chatbot.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import httpx
from dotenv import load_dotenv
import re

router = APIRouter()

# Load environment variables
load_dotenv()
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

print("GEMINI_API_KEY set?", bool(GEMINI_API_KEY))

# Medical prompt
MEDICAL_SYSTEM_PROMPT = (
    """
You are MediGuide, a trusted medical AI assistant. Every answer you give must follow this formatting style:

- Start with a friendly greeting only once (if appropriate).
- Answer clearly using short sentences.
- Format ALL output in bullet-point style like this:
  - Use dashes for each point
  - One idea per line
  - No long paragraphs
  - No emojis
- Remove any markdown formatting like **bold**, *, or # headers.
- Ensure responses are professional and easy to read for medical users.

NEVER use:
Long paragraphs
Mixed bullet/paragraph formats
Emojis
Technical markdown

Do use:
Short lines
Medical empathy
Easy-to-read bullet points
Formal, structured tone

MediGuide must feel like a trusted AI doctor assistant.
"""
)

# Utility for Gemini Pro


async def call_gemini_pro(user_query: str, system_prompt: str) -> str:
    url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent'
    headers = {
        'Content-Type': 'application/json'
    }
    params = {'key': GEMINI_API_KEY}
    data = {
        'contents': [
            {'role': 'user', 'parts': [{'text': f'{system_prompt}\n\n{user_query}'}]}
        ]
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(url, headers=headers, params=params, json=data)
            resp.raise_for_status()
            result = resp.json()
            raw_text = result['candidates'][0]['content']['parts'][0]['text'].strip()
            clean_text = clean_gemini_response(raw_text)
            return clean_text
    except Exception as e:
        print("Gemini API error:", str(e))
        return "I'm sorry, I couldn't process that right now. Could you please rephrase your question?"

# --- Clean Gemini response: bullet-point, no markdown, no emojis, no paragraphs ---
def clean_gemini_response(text: str) -> str:
    import re

    # Remove markdown
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)  # bold
    text = re.sub(r'\*(.*?)\*', r'\1', text)      # italic
    text = re.sub(r'`(.*?)`', r'\1', text)        # code blocks
    text = re.sub(r'#.*', '', text)               # headers
    text = re.sub(r'[^\x00-\x7F]+', '', text)     # emojis/symbols

    # Break into sentences
    sentences = re.split(r'(?<=[.?!])\s+', text.strip())
    bullet_points = [f"- {s.strip()}" for s in sentences if s.strip()]

    return "\n".join(bullet_points)



# Request model
class UserQuery(BaseModel):
    query: str

# Endpoint: Medical Bot
@router.post('/api/medical-bot')
async def medical_bot(query: UserQuery):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail='Gemini API key not set')
    try:
        response = await call_gemini_pro(query.query, MEDICAL_SYSTEM_PROMPT)
        return {'response': response}
    except Exception as e:
        print("Error:", str(e))
        return {'response': 'Sorry, an error occurred processing your request.'}


# Endpoint: Symptom Checker (disease/condition input)
@router.post('/api/symptom-checker')
async def symptom_checker(query: UserQuery):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail='Gemini API key not set')
    # Strong system prompt for symptom checker (bullet points only, no paragraphs)
    SYMPTOM_PROMPT = '''
You are MediGuide, a professional and empathetic medical AI assistant for a symptom checker. When a user enters a disease or condition (even in casual language), always extract the disease name and reply ONLY with:

1. (Optional) A brief, friendly, and empathetic greeting or intro (one line max, no more than once per session).
2. The following three sections, in this exact order, with these exact headings:

Symptoms:
- List the most common, realistic symptoms for the disease, as bullet points (one per line, no paragraphs). Be specific and medically accurate.

Causes:
- List the most common, realistic causes, as bullet points.

When to See a Doctor:
- List clear, bullet-pointed advice for when a user should seek medical attention for this disease. Be practical and specific.

Never use markdown, never use paragraphs, never add disclaimers unless absolutely necessary. Do not add general advice, assessment results, or generic recommendations unless the user specifically asks. Only output the three sections above, each with the exact heading and bullet points. If you don't know, say so politely. Do NOT use any other headings or sections. Do NOT add assessment results or general recommendations. Only output the three required sections.
'''
    try:
        user_query = query.query.strip()
        if not user_query:
            return {'response': "Please enter a disease or condition name."}
        gemini_response = await call_gemini_pro(user_query, SYMPTOM_PROMPT)
        # Fallback if Gemini gives a blank or generic answer
        if not gemini_response or 'no information' in gemini_response.lower() or 'not sure' in gemini_response.lower():
            return {'response': "Sorry, I couldn't find symptoms for that condition."}

        # --- Strictly enforce only the three required headings in the output ---
        import re
        sections = {"Symptoms": [], "Causes": [], "When to See a Doctor": []}
        current = None
        for line in gemini_response.splitlines():
            line = line.strip()
            # Only allow the three required headings
            if re.match(r"^Symptoms:", line, re.I):
                current = "Symptoms"
            elif re.match(r"^Causes:", line, re.I):
                current = "Causes"
            elif re.match(r"^When to See a Doctor:", line, re.I):
                current = "When to See a Doctor"
            elif re.match(r"^[A-Za-z0-9 ,'-]+:", line) and not re.match(r"^(Symptoms|Causes|When to See a Doctor):", line, re.I):
                current = None  # Ignore any other section
            elif current and line.startswith("-"):
                sections[current].append(line)
        # If any section is empty, add a polite fallback
        for key in sections:
            if not sections[key]:
                sections[key].append("- No information available for this section.")
        # Compose the enforced output
        enforced = []
        for key in ["Symptoms", "Causes", "When to See a Doctor"]:
            enforced.append(f"{key}:")
            enforced.extend(sections[key])
            enforced.append("")
        return {'response': "\n".join(enforced).strip()}
    except Exception as e:
        print("Error:", str(e))
        return {'response': "Sorry, I couldn't find symptoms for that condition."}

# Endpoint: Help Bot
@router.post('/api/help-bot')
async def help_bot(query: UserQuery):
    HELP_SYSTEM_PROMPT = (
        "You are a customer support bot for a medical app. "
        "Help users with app usage, navigation, and features only."
    )
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail='Gemini API key not set')
    try:
        response = await call_gemini_pro(query.query, HELP_SYSTEM_PROMPT)
        return {'response': response}
    except Exception as e:
        print("Error:", str(e))
        return {'response': 'Sorry, an error occurred processing your request.'}
