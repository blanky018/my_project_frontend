#!/usr/bin/env python3
"""
Script to create test courses and data for testing
"""
import os
import sys
import django

# Add the backend directory to Python path
sys.path.append('backend')

# Set up Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from core.models import Course, Lecturer, HOD, User

def create_test_courses():
    """Create test courses for different levels"""
    
    # Create a test lecturer
    lecturer_user, created = User.objects.get_or_create(
        username='test_lecturer',
        email='lecturer@test.com',
        defaults={'is_lecturer': True}
    )
    lecturer, _ = Lecturer.objects.get_or_create(
        user=lecturer_user,
        defaults={'department': 'Computer Science'}
    )
    
    # Create a test HOD
    hod_user, created = User.objects.get_or_create(
        username='test_hod',
        email='hod@test.com',
        defaults={'is_hod': True}
    )
    hod, _ = HOD.objects.get_or_create(
        user=hod_user,
        defaults={'department': 'Computer Science'}
    )
    
    # Test courses for different levels
    test_courses = [
        # 200 level courses
        {
            'code': 'CSC201',
            'title': 'Introduction to Programming',
            'level': '200',
            'department': 'Computer Science',
            'semester': 'First',
            'credit_units': 3
        },
        {
            'code': 'CSC202',
            'title': 'Data Structures',
            'level': '200',
            'department': 'Computer Science',
            'semester': 'Second',
            'credit_units': 3
        },
        {
            'code': 'CSC203',
            'title': 'Computer Organization',
            'level': '200',
            'department': 'Computer Science',
            'semester': 'First',
            'credit_units': 2
        },
        # 300 level courses
        {
            'code': 'CSC301',
            'title': 'Software Engineering',
            'level': '300',
            'department': 'Computer Science',
            'semester': 'First',
            'credit_units': 3
        },
        {
            'code': 'CSC302',
            'title': 'Database Systems',
            'level': '300',
            'department': 'Computer Science',
            'semester': 'Second',
            'credit_units': 3
        },
        {
            'code': 'CSC303',
            'title': 'Operating Systems',
            'level': '300',
            'department': 'Computer Science',
            'semester': 'First',
            'credit_units': 3
        },
        # 400 level courses
        {
            'code': 'CSC401',
            'title': 'Computer Networks',
            'level': '400',
            'department': 'Computer Science',
            'semester': 'First',
            'credit_units': 3
        },
        {
            'code': 'CSC402',
            'title': 'Artificial Intelligence',
            'level': '400',
            'department': 'Computer Science',
            'semester': 'Second',
            'credit_units': 3
        },
        # Different department courses (should not show to CS students)
        {
            'code': 'MAT201',
            'title': 'Calculus I',
            'level': '200',
            'department': 'Mathematics',
            'semester': 'First',
            'credit_units': 3
        },
        {
            'code': 'PHY201',
            'title': 'Physics I',
            'level': '200',
            'department': 'Physics',
            'semester': 'First',
            'credit_units': 3
        }
    ]
    
    created_count = 0
    for course_data in test_courses:
        course, created = Course.objects.get_or_create(
            code=course_data['code'],
            defaults={
                'title': course_data['title'],
                'level': course_data['level'],
                'department': course_data['department'],
                'semester': course_data['semester'],
                'credit_units': course_data['credit_units'],
                'created_by': lecturer,
                'is_published': True,  # Make them published so students can see them
                'approved_by': hod,
            }
        )
        if created:
            created_count += 1
            print(f"✅ Created course: {course.code} - {course.title}")
        else:
            print(f"ℹ️  Course already exists: {course.code} - {course.title}")
    
    print(f"\n📚 Created {created_count} new courses")
    print(f"📊 Total courses in database: {Course.objects.count()}")
    
    # Show courses by level
    print("\n📋 Courses by level:")
    for level in ['200', '300', '400']:
        cs_courses = Course.objects.filter(level=level, department='Computer Science', is_published=True)
        print(f"  Level {level}: {cs_courses.count()} courses")
        for course in cs_courses:
            print(f"    - {course.code}: {course.title}")

if __name__ == "__main__":
    print("🎓 Creating test courses and data...")
    create_test_courses()
    print("\n✅ Test data creation completed!")

