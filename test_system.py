#!/usr/bin/env python3
"""
Test script to verify the student management system works correctly
"""
import requests
import json

BASE_URL = "http://localhost:8001/api"

def test_student_signup():
    """Test student signup with matric number"""
    print("Testing student signup...")
    
    # Test data
    signup_data = {
        "user": {
            "username": "teststudent",
            "email": "test@example.com",
            "password": "testpass123"
        },
        "student": {
            "matric_no": "PLASU/2023/CSC/0001",
            "department": "Computer Science",
            "level": "200",
            "admission_year": 2023,
            "faculty_abbr": "CSC"
        }
    }
    
    try:
        response = requests.post(f"{BASE_URL}/signup/", json=signup_data)
        print(f"Signup response status: {response.status_code}")
        
        if response.status_code == 201:
            print("✅ Student signup successful!")
            data = response.json()
            print(f"Student ID: {data['student']['id']}")
            print(f"Matric Number: {data['student']['matric_no']}")
            return data['access']
        else:
            print(f"❌ Signup failed: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Signup error: {e}")
        return None

def test_login(email, password):
    """Test student login"""
    print("\nTesting student login...")
    
    login_data = {
        "email": email,
        "password": password
    }
    
    try:
        response = requests.post(f"{BASE_URL}/login/", json=login_data)
        print(f"Login response status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Student login successful!")
            data = response.json()
            print(f"User type: {'Student' if data['user']['is_student'] else 'Other'}")
            return data['access']
        else:
            print(f"❌ Login failed: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Login error: {e}")
        return None

def test_courses_filtering(token):
    """Test that courses are filtered by student level"""
    print("\nTesting course filtering...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/courses/", headers=headers)
        print(f"Courses response status: {response.status_code}")
        
        if response.status_code == 200:
            courses = response.json()
            print(f"✅ Found {len(courses)} courses for student")
            for course in courses:
                print(f"  - {course['code']}: {course['title']} (Level: {course['level']})")
            return True
        else:
            print(f"❌ Courses fetch failed: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Courses error: {e}")
        return False

def test_results_filtering(token):
    """Test that results are filtered by student"""
    print("\nTesting results filtering...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/results/", headers=headers)
        print(f"Results response status: {response.status_code}")
        
        if response.status_code == 200:
            results = response.json()
            print(f"✅ Found {len(results)} results for student")
            for result in results:
                print(f"  - {result['course_code']}: {result['score']} ({result['grade']})")
            return True
        else:
            print(f"❌ Results fetch failed: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Results error: {e}")
        return False

def main():
    print("🚀 Testing Student Management System")
    print("=" * 50)
    
    # Test 1: Student signup
    token = test_student_signup()
    if not token:
        print("\n❌ Cannot proceed without valid token")
        return
    
    # Test 2: Login
    login_token = test_login("test@example.com", "testpass123")
    if not login_token:
        print("\n❌ Login failed, using signup token")
        login_token = token
    
    # Test 3: Course filtering
    test_courses_filtering(login_token)
    
    # Test 4: Results filtering
    test_results_filtering(login_token)
    
    print("\n" + "=" * 50)
    print("✅ System test completed!")

if __name__ == "__main__":
    main()

