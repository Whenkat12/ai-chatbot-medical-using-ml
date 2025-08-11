#!/usr/bin/env python3
"""
Simple test script to verify the reminders API is working
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_reminders_api():
    """Test the reminders API endpoints"""
    
    print("🧪 Testing MediGuide Reminders API...")
    print("=" * 50)
    
    # Test 1: Check if server is running
    try:
        response = requests.get(f"{BASE_URL}/")
        if response.status_code == 200:
            print("✅ Server is running:", response.json())
        else:
            print("❌ Server response:", response.status_code)
            return
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Make sure it's running on http://localhost:8000")
        return
    
    # Test 2: Check API documentation
    try:
        response = requests.get(f"{BASE_URL}/docs")
        if response.status_code == 200:
            print("✅ API documentation available at /docs")
        else:
            print("⚠️ API documentation not available")
    except:
        print("⚠️ Could not check API documentation")
    
    # Test 3: Test reminders endpoint (without auth - should fail)
    try:
        test_reminder = {
            "title": "Test Medicine",
            "time": "2024-01-01T10:00:00Z",
            "dosage": "100mg",
            "frequency": "once",
            "times": ["10:00"],
            "startDate": "2024-01-01",
            "endDate": "2024-01-31",
            "notes": "Test reminder"
        }
        
        response = requests.post(f"{BASE_URL}/api/reminders", json=test_reminder)
        if response.status_code == 401:
            print("✅ Reminders endpoint requires authentication (correct behavior)")
        else:
            print(f"⚠️ Unexpected response from reminders endpoint: {response.status_code}")
            print(f"Response: {response.text}")
    except Exception as e:
        print(f"❌ Error testing reminders endpoint: {e}")
    
    print("\n" + "=" * 50)
    print("🎯 Next steps:")
    print("1. Start the backend server: python main.py")
    print("2. Start the frontend: npm run dev")
    print("3. Test the reminder creation in the UI")
    print("4. Check the browser console for any errors")

if __name__ == "__main__":
    test_reminders_api()
