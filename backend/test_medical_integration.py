# test_medical_integration.py
import sys
import os

# Add the parent directory to the path to access the medical dataset
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def test_medical_integration():
    """Test the medical encyclopedia integration"""
    try:
        from enhanced_medical_chatbot import (
            get_enhanced_medical_response,
            get_enhanced_symptom_checker_response,
            get_enhanced_treatment_info
        )
        
        print("✅ Enhanced medical chatbot imported successfully")
        
        # Test medical response
        test_query = "diabetes"
        response = get_enhanced_medical_response(test_query)
        print(f"\n📋 Test Query: {test_query}")
        print(f"📝 Response: {response[:200]}...")
        
        # Test symptom checker
        test_symptoms = "fever headache"
        symptom_response = get_enhanced_symptom_checker_response(test_symptoms)
        print(f"\n🏥 Test Symptoms: {test_symptoms}")
        print(f"📝 Symptom Response: {symptom_response[:200]}...")
        
        # Test treatment info
        test_condition = "hypertension"
        treatment_response = get_enhanced_treatment_info(test_condition)
        print(f"\n💊 Test Condition: {test_condition}")
        print(f"📝 Treatment Response: {treatment_response[:200]}...")
        
        print("\n✅ All tests completed successfully!")
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False
    except Exception as e:
        print(f"❌ Test error: {e}")
        return False

if __name__ == "__main__":
    test_medical_integration() 