from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone

# Custom User model to distinguish roles
class User(AbstractUser):
    is_student = models.BooleanField(default=False)
    is_lecturer = models.BooleanField(default=False)
    is_hod = models.BooleanField(default=False)
    # Email is required for login
    email = models.EmailField(unique=True)
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email

class Hostel(models.Model):
    name = models.CharField(max_length=100)
    room_number = models.CharField(max_length=10)
    capacity = models.IntegerField()
    current_occupancy = models.IntegerField(default=0)
    contact = models.CharField(max_length=100)

    def has_space(self):
        return self.current_occupancy < self.capacity

    def allocate(self):
        if self.has_space():
            self.current_occupancy += 1
            self.save()
            return True
        return False

    def __str__(self):
        return f"{self.name} - Room {self.room_number}"

class Student(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    matric_no = models.CharField(max_length=50, unique=True)
    department = models.CharField(max_length=100)
    level = models.CharField(max_length=10)
    admission_year = models.PositiveIntegerField()
    faculty_abbr = models.CharField(max_length=10)
    hostel = models.ForeignKey(Hostel, null=True, blank=True, on_delete=models.SET_NULL)

    def save(self, *args, **kwargs):
        if not self.hostel:
            # Auto-allocate hostel if available
            hostel = Hostel.objects.filter(current_occupancy__lt=models.F('capacity')).first()
            if hostel:
                hostel.allocate()
                self.hostel = hostel
        super().save(*args, **kwargs)

    def calculate_cgpa(self):
        """Calculate CGPA based on approved results"""
        approved_results = Result.objects.filter(student=self, is_approved=True)
        if not approved_results.exists():
            return 0.0
        
        total_points = 0
        total_units = 0
        
        grade_points = {
            'A': 5.0, 'B': 4.0, 'C': 3.0, 'D': 2.0, 'E': 1.0, 'F': 0.0
        }
        
        for result in approved_results:
            grade_point = grade_points.get(result.grade, 0.0)
            credit_units = result.course.credit_units
            total_points += grade_point * credit_units
            total_units += credit_units
        
        return round(total_points / total_units, 2) if total_units > 0 else 0.0

    def __str__(self):
        return f"{self.user.get_full_name()} ({self.matric_no})"

class Lecturer(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    department = models.CharField(max_length=100)

    def __str__(self):
        return self.user.get_full_name()

class HOD(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    department = models.CharField(max_length=100)

    def __str__(self):
        return self.user.get_full_name()

class Course(models.Model):
    code = models.CharField(max_length=20)
    title = models.CharField(max_length=100)
    semester = models.CharField(max_length=10)
    level = models.CharField(max_length=10)
    department = models.CharField(max_length=100)
    credit_units = models.PositiveIntegerField(default=3)
    created_by = models.ForeignKey(Lecturer, on_delete=models.SET_NULL, null=True, blank=True)
    is_published = models.BooleanField(default=False)
    approved_by = models.ForeignKey(HOD, on_delete=models.SET_NULL, null=True, blank=True)
    approved_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.code} - {self.title}"

class Result(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    course = models.ForeignKey(Course, on_delete=models.CASCADE)
    score = models.FloatField()
    grade = models.CharField(max_length=2)
    session = models.CharField(max_length=20)
    semester = models.CharField(max_length=10)
    uploaded_by = models.ForeignKey(Lecturer, on_delete=models.SET_NULL, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_approved = models.BooleanField(default=False)
    approved_by = models.ForeignKey(HOD, on_delete=models.SET_NULL, null=True, blank=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    is_declined = models.BooleanField(default=False)
    decline_reason = models.TextField(blank=True)

    def __str__(self):
        return f"{self.student.matric_no} - {self.course.code}"

class Payment(models.Model):
    PAYMENT_TYPE_CHOICES = (
        ('tuition', 'Tuition'),
        ('hostel', 'Hostel'),
    )
    STATUS_CHOICES = (
        ('paid', 'Paid'),
        ('pending', 'Pending'),
    )
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_type = models.CharField(max_length=20, choices=PAYMENT_TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    date = models.DateTimeField(auto_now_add=True)
    reference = models.CharField(max_length=100, unique=True)

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Auto-allocate hostel if hostel payment is made and student has no hostel
        if self.payment_type == 'hostel' and self.status == 'paid' and not self.student.hostel:
            available_hostel = Hostel.objects.filter(current_occupancy__lt=models.F('capacity')).first()
            if available_hostel:
                available_hostel.allocate()
                self.student.hostel = available_hostel
                self.student.save()

    def __str__(self):
        return f"{self.student.matric_no} - {self.payment_type} - {self.status}"

class Biodata(models.Model):
    student = models.OneToOneField(Student, on_delete=models.CASCADE)
    nationality = models.CharField(max_length=50, blank=True)
    state = models.CharField(max_length=50, blank=True)
    lga = models.CharField(max_length=50, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    passport = models.ImageField(upload_to='passports/', null=True, blank=True)

    def __str__(self):
        return f"{self.student.user.username} - Biodata"

class StaffRegistrationID(models.Model):
    ROLE_CHOICES = (
        ('lecturer', 'Lecturer'),
        ('hod', 'HOD'),
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    reg_id = models.CharField(max_length=50, unique=True)
    used = models.BooleanField(default=False)
    used_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.role} - {self.reg_id}"

class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    link = models.CharField(max_length=200, blank=True)

    def __str__(self):
        return f"{self.user.username} - {self.title}"