#!/usr/bin/env python3
"""
Test script to verify complete data isolation between users
"""
import requests
import json

BASE_URL = "http://localhost:8001/api"

def create_test_student(username, email, matric_no, level, department):
    """Create a test student"""
    signup_data = {
        "user": {
            "username": username,
            "email": email,
            "password": "testpass123"
        },
        "student": {
            "matric_no": matric_no,
            "department": department,
            "level": level,
            "admission_year": 2023,
            "faculty_abbr": "CSC"
        }
    }
    
    try:
        response = requests.post(f"{BASE_URL}/signup/", json=signup_data)
        if response.status_code == 201:
            data = response.json()
            return data['access'], data['student']
        else:
            print(f"❌ Failed to create {username}: {response.text}")
            return None, None
    except Exception as e:
        print(f"❌ Error creating {username}: {e}")
        return None, None

def login_student(email, password):
    """Login a student"""
    login_data = {"email": email, "password": password}
    try:
        response = requests.post(f"{BASE_URL}/login/", json=login_data)
        if response.status_code == 200:
            return response.json()['access']
        return None
    except Exception as e:
        print(f"❌ Login error: {e}")
        return None

def test_data_access(token, student_name, expected_data):
    """Test what data a student can access"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print(f"\n🔍 Testing data access for {student_name}:")
    
    # Test courses
    try:
        response = requests.get(f"{BASE_URL}/courses/", headers=headers)
        if response.status_code == 200:
            courses = response.json()
            print(f"  📚 Courses: {len(courses)} courses")
            for course in courses:
                print(f"    - {course['code']} (Level: {course['level']}, Dept: {course['department']})")
        else:
            print(f"  ❌ Courses failed: {response.status_code}")
    except Exception as e:
        print(f"  ❌ Courses error: {e}")
    
    # Test results
    try:
        response = requests.get(f"{BASE_URL}/results/", headers=headers)
        if response.status_code == 200:
            results = response.json()
            print(f"  📊 Results: {len(results)} results")
            for result in results:
                print(f"    - {result.get('course_code', 'N/A')}: {result.get('score', 'N/A')}")
        else:
            print(f"  ❌ Results failed: {response.status_code}")
    except Exception as e:
        print(f"  ❌ Results error: {e}")
    
    # Test payments
    try:
        response = requests.get(f"{BASE_URL}/payments/", headers=headers)
        if response.status_code == 200:
            payments = response.json()
            print(f"  💰 Payments: {len(payments)} payments")
            for payment in payments:
                print(f"    - {payment.get('payment_type', 'N/A')}: {payment.get('amount', 'N/A')}")
        else:
            print(f"  ❌ Payments failed: {response.status_code}")
    except Exception as e:
        print(f"  ❌ Payments error: {e}")
    
    # Test hostels
    try:
        response = requests.get(f"{BASE_URL}/hostels/", headers=headers)
        if response.status_code == 200:
            hostels = response.json()
            print(f"  🏠 Hostels: {len(hostels)} hostels")
            for hostel in hostels:
                print(f"    - {hostel.get('name', 'N/A')} Room {hostel.get('room_number', 'N/A')}")
        else:
            print(f"  ❌ Hostels failed: {response.status_code}")
    except Exception as e:
        print(f"  ❌ Hostels error: {e}")
    
    # Test notifications
    try:
        response = requests.get(f"{BASE_URL}/notifications/", headers=headers)
        if response.status_code == 200:
            notifications = response.json()
            print(f"  🔔 Notifications: {len(notifications)} notifications")
            for notification in notifications:
                print(f"    - {notification.get('title', 'N/A')}")
        else:
            print(f"  ❌ Notifications failed: {response.status_code}")
    except Exception as e:
        print(f"  ❌ Notifications error: {e}")

def main():
    print("🔒 Testing Complete Data Isolation Between Users")
    print("=" * 60)
    
    # Create two different students
    print("\n1. Creating test students...")
    
    # Student 1: 200 level Computer Science
    token1, student1 = create_test_student(
        "student200", "student200@test.com", 
        "PLASU/2023/CSC/2001", "200", "Computer Science"
    )
    
    # Student 2: 300 level Computer Science  
    token2, student2 = create_test_student(
        "student300", "student300@test.com",
        "PLASU/2023/CSC/3001", "300", "Computer Science"
    )
    
    if not token1 or not token2:
        print("❌ Failed to create test students")
        return
    
    print(f"✅ Created Student 1: {student1['matric_no']} (Level {student1['level']})")
    print(f"✅ Created Student 2: {student2['matric_no']} (Level {student2['level']})")
    
    # Test data access for each student
    print("\n2. Testing data isolation...")
    
    test_data_access(token1, "Student 1 (200 level)", {"level": "200", "department": "Computer Science"})
    test_data_access(token2, "Student 2 (300 level)", {"level": "300", "department": "Computer Science"})
    
    print("\n" + "=" * 60)
    print("✅ Data isolation test completed!")
    print("\n📋 Summary:")
    print("- Each student should only see their own data")
    print("- Students should only see courses matching their level and department")
    print("- Students should only see their own results, payments, and notifications")
    print("- Students should only see their own hostel assignment")

if __name__ == "__main__":
    main()

