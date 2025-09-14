#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from backend.core.models import User, Lecturer, HOD

def create_lecturer(email, username, password, department):
    user = User.objects.create_user(
        email=email,
        username=username,
        password=password,
        is_lecturer=True,
        is_student=False,
        is_hod=False
    )
    Lecturer.objects.create(user=user, department=department)
    print(f"Lecturer created: {email} / {password}")

def create_hod(email, username, password, department):
    user = User.objects.create_user(
        email=email,
        username=username,
        password=password,
        is_lecturer=False,
        is_student=False,
        is_hod=True
    )
    HOD.objects.create(user=user, department=department)
    print(f"HOD created: {email} / {password}")

# Example usage:
if __name__ == '__main__':
    # Change these values as needed
    create_lecturer("lecturer2@example.com", "lecturer2", "lecturerpass", "Computer Science")
    create_hod("hod2@example.com", "hod2", "hodpass", "Computer Science")










