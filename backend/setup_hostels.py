#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from core.models import Hostel

def create_hostels():
    hostels_data = [
        {'name': 'Male Hostel A', 'room_number': 'A101', 'capacity': 4, 'contact': '08012345678'},
        {'name': 'Male Hostel A', 'room_number': 'A102', 'capacity': 4, 'contact': '08012345678'},
        {'name': 'Male Hostel A', 'room_number': 'A103', 'capacity': 4, 'contact': '08012345678'},
        {'name': 'Female Hostel B', 'room_number': 'B101', 'capacity': 4, 'contact': '08087654321'},
        {'name': 'Female Hostel B', 'room_number': 'B102', 'capacity': 4, 'contact': '08087654321'},
        {'name': 'Female Hostel B', 'room_number': 'B103', 'capacity': 4, 'contact': '08087654321'},
    ]
    
    for data in hostels_data:
        hostel, created = Hostel.objects.get_or_create(
            room_number=data['room_number'],
            defaults=data
        )
        if created:
            print(f"Created hostel: {hostel}")
        else:
            print(f"Hostel already exists: {hostel}")

if __name__ == '__main__':
    create_hostels()






