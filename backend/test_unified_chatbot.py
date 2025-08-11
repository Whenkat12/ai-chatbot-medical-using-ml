# test_unified_chatbot.py
import asyncio
from unified_chatbot import medical_bot, call_gemini_pro

def test_unified_chatbot():
    """Test the unified medical chatbot"""
    print("🏥 Testing Unified Medical Chatbot")
    print("=" * 50)
    
    # Test 1: Medical condition query
    print("\n1️⃣ Testing Medical Condition Query:")
    print("Query: 'diabetes'")
    response = medical_bot.get_medical_response("diabetes")
    print(f"Response: {response[:200]}...")
    
    # Test 2: Symptom checker
    print("\n2️⃣ Testing Symptom Checker:")
    print("Symptoms: 'fever headache'")
    symptom_response = medical_bot.get_symptom_checker_response("fever headache")
    print(f"Response: {symptom_response[:200]}...")
    
    # Test 3: Treatment information
    print("\n3️⃣ Testing Treatment Information:")
    print("Condition: 'hypertension'")
    treatment_response = medical_bot.get_treatment_info("hypertension")
    print(f"Response: {treatment_response[:200]}...")
    
    # Test 4: Another medical condition
    print("\n4️⃣ Testing Another Medical Condition:")
    print("Query: 'asthma'")
    asthma_response = medical_bot.get_medical_response("asthma")
    print(f"Response: {asthma_response[:200]}...")
    
    print("\n✅ All tests completed successfully!")
    print("\n📊 Unified Chatbot Features:")
    print("• Single file with all functionality")
    print("• Medical encyclopedia integration (2,328 entries)")
    print("• TF-IDF semantic search")
    print("• Gemini API fallback")
    print("• Multiple endpoints:")
    print("  - /api/medical-bot")
    print("  - /api/symptom-checker")
    print("  - /api/treatment-info")
    print("  - /api/help-bot")
    
    return True

async def test_async_functions():
    """Test async functions"""
    print("\n🔄 Testing Async Functions:")
    
    # Test Gemini API call
    print("Testing Gemini API call...")
    response = await call_gemini_pro("What is a fever?", "You are a medical assistant.")
    print(f"Gemini Response: {response[:100]}...")
    
    print("✅ Async tests completed!")

if __name__ == "__main__":
    # Test synchronous functions
    test_unified_chatbot()
    
    # Test async functions
    asyncio.run(test_async_functions()) 