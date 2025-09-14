# Plateau State University Student Portal

A full-stack student management system with Django backend and React frontend.

## Project Structure

```
my_project/
├── backend/                 # Django backend
│   ├── core/               # Main Django app
│   │   ├── models.py       # Database models
│   │   ├── views.py        # API views
│   │   ├── serializers.py  # Data serializers
│   │   └── urls.py         # URL routing
│   ├── settings.py         # Django settings
│   └── urls.py             # Main URL config
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── api.jsx         # API functions
│   │   └── App.jsx         # Main app component
│   └── package.json        # Frontend dependencies
└── manage.py               # Django management script
```

## Features

### Student Features
- Student registration and login
- Profile management with biodata (nationality, state, LGA, DOB, passport)
- View and download results
- Check payment status and history
- View allocated courses
- Hostel information
- Notifications

### Lecturer Features
- Upload courses (pending HOD approval)
- Upload results (pending HOD approval)
- View uploaded content

### HOD Features
- Approve/reject lecturer uploads
- Manage course and result publications
- Department oversight

## Setup Instructions

### Backend Setup

1. **Install Python dependencies:**
   ```bash
   pip install django djangorestframework django-cors-headers djangorestframework-simplejwt pillow
   ```

2. **Run database migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

3. **Create a superuser:**
   ```bash
   python manage.py createsuperuser
   ```

4. **Start the backend server:**
   ```bash
   python manage.py runserver 8001
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the frontend server:**
   ```bash
   npm run dev
   ```

## User Management

### Creating Lecturer and HOD Accounts

**Important:** After creating a superuser, you must create lecturer and HOD accounts through Django admin or by setting the appropriate flags.

#### Method 1: Django Admin (Recommended)
1. Go to `http://localhost:8001/admin/`
2. Login with your superuser credentials
3. Create new users in the "Users" section
4. Set the appropriate flags:
   - For lecturer: Check `is_lecturer` and set `is_student = False`, `is_hod = False`
   - For HOD: Check `is_hod` and set `is_student = False`, `is_lecturer = False`

#### Method 2: Django Shell
```python
python manage.py shell

from django.contrib.auth import get_user_model
from backend.core.models import Lecturer, HOD

User = get_user_model()

# Create lecturer
lecturer_user = User.objects.create_user(
    username='lecturer1',
    email='lecturer@example.com',
    password='password123',
    is_lecturer=True
)
Lecturer.objects.create(user=lecturer_user, department='Computer Science')

# Create HOD
hod_user = User.objects.create_user(
    username='hod1',
    email='hod@example.com',
    password='password123',
    is_hod=True
)
HOD.objects.create(user=hod_user, department='Computer Science')
```

### Test Credentials

After setup, you can test with these accounts:

- **Student:** Register through the signup page
- **Lecturer:** Use the credentials you created above
- **HOD:** Use the credentials you created above

## API Endpoints

### Authentication
- `POST /api/login/` - User login
- `POST /api/signup/` - Student registration
- `POST /api/password-reset/` - Password reset

### Student Endpoints
- `GET /api/profile/` - Get user profile
- `GET /api/results/` - Get student results
- `GET /api/payments/` - Get payment history
- `GET /api/courses/` - Get allocated courses
- `GET /api/hostels/` - Get hostel information

### Biodata Management
- `GET /api/biodata/` - Get student biodata
- `POST /api/biodata/` - Create biodata
- `PUT /api/biodata/{id}/` - Update biodata

### Lecturer Endpoints
- `POST /api/lecturer/course/upload/` - Upload course
- `POST /api/lecturer/result/upload/` - Upload result

### HOD Endpoints
- `GET /api/hod/pending-approvals/` - Get pending approvals
- `POST /api/hod/course/{id}/approve/` - Approve course
- `POST /api/hod/result/{id}/approve/` - Approve result

## Troubleshooting

### Lecturer/HOD Login Issues

If you're getting "Unauthorized" errors for lecturer and HOD logins:

1. **Check user flags in Django admin:**
   - Ensure `is_lecturer` or `is_hod` is checked
   - Ensure `is_student` is unchecked
   - Ensure `is_active` is checked

2. **Verify user creation:**
   - Check that both `User` and `Lecturer`/`HOD` records exist
   - Ensure the user is not a superuser (unless intended)

3. **Check database:**
   ```python
   python manage.py shell
   
   from django.contrib.auth import get_user_model
   User = get_user_model()
   
   # Check lecturer users
   lecturers = User.objects.filter(is_lecturer=True)
   for user in lecturers:
       print(f"Lecturer: {user.username}, Active: {user.is_active}")
   
   # Check HOD users
   hods = User.objects.filter(is_hod=True)
   for user in hods:
       print(f"HOD: {user.username}, Active: {user.is_active}")
   ```

### Common Issues

1. **"No module named 'core'"**
   - Ensure you're running commands from the project root (where `manage.py` is)
   - Check that `backend/core/__init__.py` exists

2. **"no such table: core_user"**
   - Run `python manage.py makemigrations` and `python manage.py migrate`
   - If issues persist, delete `db.sqlite3` and migration files, then re-run migrations

3. **Frontend build errors**
   - Ensure all dependencies are installed with `npm install`
   - Check that `@vitejs/plugin-react` is installed

## Database Models

### User Model
- Custom user model extending `AbstractUser`
- Role flags: `is_student`, `is_lecturer`, `is_hod`
- Email as primary login field

### Student Model
- Basic student information (department, level, admission year)
- Matric number (auto-generated after tuition payment)
- Hostel allocation

### Biodata Model
- Student personal information (nationality, state, LGA, DOB)
- Passport photograph
- Matric number (optional for new students)

### Course & Result Models
- Course information with approval workflow
- Result uploads with lecturer attribution and HOD approval

### Payment Model
- Tuition and hostel payments
- Automatic matric number generation on tuition payment

## Development Notes

- Backend runs on port 8001
- Frontend runs on port 5173
- CORS is configured to allow all origins (development only)
- JWT authentication is used for API security
- Media files are served from `/media/` directory







