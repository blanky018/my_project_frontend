#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from core.models import User, Student, Course, Result, Lecturer, HOD
from django.contrib.auth.hashers import make_password

def test_pdf_endpoint():
    # Create test data if it doesn't exist
    try:
        # Create a test user
        user = User.objects.get(email='test@example.com')
    except User.DoesNotExist:
        user = User.objects.create(
            email='test@example.com',
            username='teststudent',
            password=make_password('testpass123'),
            is_student=True
        )
        
        # Create a test student
        student = Student.objects.create(
            user=user,
            department='Computer Science',
            level='100',
            admission_year=2023,
            faculty_abbr='FNAS'
        )
        
        # Create a test lecturer
        lecturer_user = User.objects.create(
            email='lecturer@example.com',
            username='testlecturer',
            password=make_password('testpass123'),
            is_lecturer=True
        )
        lecturer = Lecturer.objects.create(
            user=lecturer_user,
            department='Computer Science'
        )
        
        # Create a test HOD
        hod_user = User.objects.create(
            email='hod@example.com',
            username='testhod',
            password=make_password('testpass123'),
            is_hod=True
        )
        hod = HOD.objects.create(
            user=hod_user,
            department='Computer Science'
        )
        
        # Create a test course
        course = Course.objects.create(
            code='CSC101',
            title='Introduction to Computer Science',
            semester='First',
            level='100',
            department='Computer Science',
            credit_units=3,
            created_by=lecturer,
            is_published=True,
            approved_by=hod
        )
        
        # Create a test result
        result = Result.objects.create(
            student=student,
            course=course,
            score=85.0,
            grade='A',
            session='2023/2024',
            semester='First',
            uploaded_by=lecturer,
            is_approved=True,
            approved_by=hod
        )
        
        print("Test data created successfully!")
    
    print("Test data exists. You can now test the PDF endpoint.")
    print("Login with email: test@example.com, password: testpass123")

if __name__ == '__main__':
    test_pdf_endpoint()






