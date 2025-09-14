from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db import transaction
from django.utils import timezone
from .models import *
from .serializers import *
from django.core.mail import send_mail
from django.conf import settings
from .models import StaffRegistrationID, Notification
from .serializers import StaffRegistrationIDSerializer, NotificationSerializer, BulkResultUploadSerializer
from io import BytesIO
from django.http import HttpResponse
from django.conf import settings
from django.views.static import serve
from reportlab.pdfgen import canvas 
from reportlab.lib.pagesizes import A4

class IsLecturer(IsAuthenticated):
    def has_permission(self, request, view):
        return super().has_permission(request, view) and getattr(request.user, 'is_lecturer', False)

class IsHOD(IsAuthenticated):
    def has_permission(self, request, view):
        return super().has_permission(request, view) and getattr(request.user, 'is_hod', False)

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # For students, only show their own profile
        if hasattr(self.request.user, 'student'):
            return Student.objects.filter(user=self.request.user)
        # For lecturers and HODs, show all students
        return Student.objects.all()

class BiodataViewSet(viewsets.ModelViewSet):
    queryset = Biodata.objects.all()
    serializer_class = BiodataSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if hasattr(self.request.user, 'student'):
            return Biodata.objects.filter(student=self.request.user.student)
        return Biodata.objects.none()

    def perform_create(self, serializer):
        serializer.save(student=self.request.user.student)

class LecturerViewSet(viewsets.ModelViewSet):
    queryset = Lecturer.objects.all()
    serializer_class = LecturerSerializer
    permission_classes = [IsAuthenticated]

class HODViewSet(viewsets.ModelViewSet):
    queryset = HOD.objects.all()
    serializer_class = HODSerializer
    permission_classes = [IsAuthenticated]

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # For students, filter courses by their level and department
        if hasattr(self.request.user, 'student'):
            student = self.request.user.student
            return Course.objects.filter(
                is_published=True,
                level=student.level,
                department=student.department
            )
        # For lecturers and HODs, show all courses
        return Course.objects.all()

    @action(detail=False, methods=['post'], permission_classes=[IsLecturer])
    def upload(self, request):
        # Lecturer creates a course (pending approval)
        if not request.user.is_lecturer:
            return Response({'detail': 'Lecturer role required'}, status=403)
        lecturer, _ = Lecturer.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
        serializer = CourseUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        course = Course.objects.create(
            code=serializer.validated_data['code'],
            title=serializer.validated_data['title'],
            semester=serializer.validated_data['semester'],
            level=serializer.validated_data['level'],
            department=serializer.validated_data['department'],
            created_by=lecturer,
            is_published=False
        )
        # Notify all HODs about pending course approval
        for hod in HOD.objects.all():
            Notification.objects.create(
                user=hod.user,
                title='New course pending approval',
                message=f"{request.user.username or request.user.email} uploaded course {course.code} - {course.title} awaiting approval.",
                link='/hod-dashboard'
            )
        return Response(CourseSerializer(course).data, status=201)

    @action(detail=True, methods=['post'], permission_classes=[IsHOD])
    def approve(self, request, pk=None):
        # HOD approves and publishes a course
        if not request.user.is_hod:
            return Response({'detail': 'HOD role required'}, status=403)
        hod, _ = HOD.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
        course = self.get_object()
        course.is_published = True
        course.approved_by = hod
        course.approved_at = timezone.now()
        course.save()
        # Notify the lecturer who created this course, if available
        if course.created_by and course.created_by.user:
            Notification.objects.create(
                user=course.created_by.user,
                title='Course approved',
                message=f'Your course {course.code} - {course.title} has been approved.',
                link='/lecturer-dashboard'
            )
        return Response(CourseSerializer(course).data)

class ResultViewSet(viewsets.ModelViewSet):
    queryset = Result.objects.all()
    serializer_class = ResultSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # For students, only show their own approved results
        if hasattr(self.request.user, 'student'):
            return Result.objects.filter(
                student=self.request.user.student,
                is_approved=True
            )
        # For lecturers and HODs, show all results
        return Result.objects.all()

    @action(detail=False, methods=['post'], permission_classes=[IsLecturer])
    def upload(self, request):
        # Lecturer uploads a result (pending approval)
        if not request.user.is_lecturer:
            return Response({'detail': 'Lecturer role required'}, status=403)
        lecturer, _ = Lecturer.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
        serializer = ResultUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = Result.objects.create(
            student=serializer.validated_data['student'],
            course=serializer.validated_data['course'],
            score=serializer.validated_data['score'],
            grade=serializer.validated_data['grade'],
            session=serializer.validated_data['session'],
            semester=serializer.validated_data['semester'],
            uploaded_by=lecturer,
            is_approved=False
        )
        return Response(ResultSerializer(result).data, status=201)

    @action(detail=True, methods=['post'], permission_classes=[IsHOD])
    def approve(self, request, pk=None):
        # HOD approves a result (publishes to student)
        if not request.user.is_hod:
            return Response({'detail': 'HOD role required'}, status=403)
        hod, _ = HOD.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
        result = self.get_object()
        result.is_approved = True
        result.approved_by = hod
        result.approved_at = timezone.now()
        result.save()
        return Response(ResultSerializer(result).data)

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # For students, only show their own payments
        if hasattr(self.request.user, 'student'):
            return Payment.objects.filter(student=self.request.user.student)
        # For lecturers and HODs, show all payments
        return Payment.objects.all()

class HostelViewSet(viewsets.ModelViewSet):
    queryset = Hostel.objects.all()
    serializer_class = HostelSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # For students, only show their own hostel
        if hasattr(self.request.user, 'student'):
            student = self.request.user.student
            if student.hostel:
                return Hostel.objects.filter(id=student.hostel.id)
            return Hostel.objects.none()
        # For lecturers and HODs, show all hostels
        return Hostel.objects.all()

@api_view(['POST'])
@permission_classes([AllowAny])
def signup(request):
    # Student registration
    with transaction.atomic():
        user_data = request.data.get('user')
        student_data = request.data.get('student')
        if not user_data or not student_data:
            return Response({'error': 'user and student data required'}, status=400)
        
        # Validate required fields
        if not student_data.get('matric_no'):
            return Response({'error': 'Matric number is required'}, status=400)
        
        # Check for existing users
        if User.objects.filter(email=user_data['email']).exists():
            return Response({'error': 'Email already exists'}, status=400)
        if User.objects.filter(username=user_data['username']).exists():
            return Response({'error': 'Username already exists'}, status=400)
        if Student.objects.filter(matric_no=student_data['matric_no']).exists():
            return Response({'error': 'Matric number already exists'}, status=400)
        
        user = User.objects.create_user(
            username=user_data['username'],
            email=user_data['email'],
            password=user_data['password'],
            is_student=True
        )
        student = Student.objects.create(
            user=user,
            matric_no=student_data['matric_no'],
            department=student_data['department'],
            level=student_data['level'],
            admission_year=student_data['admission_year'],
            faculty_abbr=student_data['faculty_abbr']
        )
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'student': StudentSerializer(student).data
        })

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    identifier = request.data.get('email') or request.data.get('username')
    password = request.data.get('password')
    
    if not identifier or not password:
        return Response({'error': 'Email/username and password required'}, status=400)
    
    # First try Django's authenticate
    user = authenticate(username=identifier, password=password)
    
    if not user:
        # Fallback: try to find user by email or username and verify password manually
        try:
            if '@' in identifier:
                user = User.objects.get(email=identifier)
            else:
                user = User.objects.get(username=identifier)
            
            if not user.check_password(password):
                user = None
        except User.DoesNotExist:
            user = None
    
    if user:
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'is_student': getattr(user, 'is_student', False),
                'is_lecturer': getattr(user, 'is_lecturer', False),
                'is_hod': getattr(user, 'is_hod', False),
            }
        })
    
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """Logout user and invalidate token"""
    try:
        refresh_token = request.data.get('refresh_token')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        return Response({'message': 'Successfully logged out'})
    except Exception as e:
        return Response({'message': 'Successfully logged out'})

@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset(request):
    email = request.data.get('email')
    if not email:
        return Response({'error': 'Email required'}, status=400)
    try:
        user = User.objects.get(email=email)
        # In production, generate a token and send a real email
        # For demo, just return success
        # send_mail('Password Reset', 'Here is your reset link...', settings.DEFAULT_FROM_EMAIL, [email])
        return Response({'message': 'If this email exists, a password reset link has been sent.'})
    except User.DoesNotExist:
        return Response({'message': 'If this email exists, a password reset link has been sent.'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    """Get user profile based on role"""
    user = request.user
    
    if user.is_student:
        try:
            student = Student.objects.get(user=user)
            return Response({
                'type': 'student',
                'data': StudentSerializer(student).data
            })
        except Student.DoesNotExist:
            return Response({'error': 'Student profile not found'}, status=404)
    
    elif user.is_lecturer:
        try:
            lecturer = Lecturer.objects.get(user=user)
            return Response({
                'type': 'lecturer',
                'data': LecturerSerializer(lecturer).data
            })
        except Lecturer.DoesNotExist:
            return Response({'error': 'Lecturer profile not found'}, status=404)
    
    elif user.is_hod:
        try:
            hod = HOD.objects.get(user=user)
            return Response({
                'type': 'hod',
                'data': HODSerializer(hod).data
            })
        except HOD.DoesNotExist:
            return Response({'error': 'HOD profile not found'}, status=404)
    
    return Response({'error': 'Unknown user type'}, status=400)

# Lecturer specific views
@api_view(['POST'])
@permission_classes([IsLecturer])
def lecturer_course_upload(request):
    """Lecturer uploads a course"""
    lecturer, _ = Lecturer.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
    serializer = CourseUploadSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    course = Course.objects.create(
        code=serializer.validated_data['code'],
        title=serializer.validated_data['title'],
        semester=serializer.validated_data['semester'],
        level=serializer.validated_data['level'],
        department=serializer.validated_data['department'],
        created_by=lecturer,
        is_published=False
    )
    return Response(CourseSerializer(course).data, status=201)

@api_view(['POST'])
@permission_classes([IsLecturer])
def lecturer_result_upload(request):
    """Lecturer uploads a result"""
    lecturer, _ = Lecturer.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
    serializer = ResultUploadSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    result = Result.objects.create(
        student=serializer.validated_data['student'],
        course=serializer.validated_data['course'],
        score=serializer.validated_data['score'],
        grade=serializer.validated_data['grade'],
        session=serializer.validated_data['session'],
        semester=serializer.validated_data['semester'],
        uploaded_by=lecturer,
        is_approved=False
    )
    return Response(ResultSerializer(result).data, status=201)

@api_view(['POST'])
@permission_classes([IsLecturer])
def lecturer_result_upload_bulk(request):
    """Lecturer uploads multiple results at once"""
    lecturer, _ = Lecturer.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
    serializer = BulkResultUploadSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    created = []
    with transaction.atomic():
        for item in serializer.validated_data['results']:
            result = Result.objects.create(
                student=item['student'],
                course=item['course'],
                score=item['score'],
                grade=item['grade'],
                session=item['session'],
                semester=item['semester'],
                uploaded_by=lecturer,
                is_approved=False
            )
            created.append(result)
        # notify HODs of pending results
        for hod in HOD.objects.all():
            Notification.objects.create(
                user=hod.user,
                title='New results pending approval',
                message=f'{request.user.username or request.user.email} uploaded {len(created)} result(s) awaiting approval.',
                link='/hod-dashboard'
            )
    return Response(ResultSerializer(created, many=True).data, status=201)

# HOD specific views
@api_view(['GET'])
@permission_classes([IsHOD])
def hod_pending_approvals(request):
    """Get pending courses and results for HOD approval"""
    pending_courses = Course.objects.filter(is_published=False)
    pending_results = Result.objects.filter(is_approved=False)
    
    return Response({
        'pending_courses': CourseSerializer(pending_courses, many=True).data,
        'pending_results': ResultSerializer(pending_results, many=True).data
    })

@api_view(['POST'])
@permission_classes([IsHOD])
def hod_course_approval(request, course_id):
    """HOD approves a course"""
    try:
        course = Course.objects.get(id=course_id)
        course.is_published = True
        hod, _ = HOD.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
        course.approved_by = hod
        course.approved_at = timezone.now()
        course.save()
        # Notify the lecturer who created this course, if available
        if course.created_by and course.created_by.user:
            Notification.objects.create(
                user=course.created_by.user,
                title='Course approved',
                message=f'Your course {course.code} - {course.title} has been approved.',
                link='/lecturer-dashboard'
            )
        return Response(CourseSerializer(course).data)
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=404)

@api_view(['POST'])
@permission_classes([IsHOD])
def hod_course_decline(request, course_id):
    """HOD declines a course with optional reason"""
    reason = request.data.get('reason', 'No reason provided')
    try:
        course = Course.objects.get(id=course_id)
        created_by_user = course.created_by.user if course.created_by else None
        code, title = course.code, course.title
        # You may choose to delete or keep as draft; we'll delete pending course
        course.delete()
        if created_by_user:
            Notification.objects.create(
                user=created_by_user,
                title='Course declined',
                message=f'Your course {code} - {title} was declined: {reason}',
                link='/lecturer-dashboard'
            )
        return Response({'status': 'declined'})
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=404)

@api_view(['POST'])
@permission_classes([IsHOD])
def hod_result_approval(request, result_id):
    """HOD approves a result"""
    try:
        result = Result.objects.get(id=result_id)
        result.is_approved = True
        hod, _ = HOD.objects.get_or_create(user=request.user, defaults={'department': request.user.username or 'Department'})
        result.approved_by = hod
        result.approved_at = timezone.now()
        result.save()
        # notify student
        Notification.objects.create(
            user=result.student.user,
            title='Result approved',
            message=f'Your result for {result.course.code} has been approved.',
            link='/results'
        )
        return Response(ResultSerializer(result).data)
    except Result.DoesNotExist:
        return Response({'error': 'Result not found'}, status=404)

@api_view(['POST'])
@permission_classes([IsHOD])
def hod_result_decline(request, result_id):
    """HOD declines a result with optional reason"""
    reason = request.data.get('reason', 'No reason provided')
    try:
        result = Result.objects.get(id=result_id)
        # Optionally we could delete or mark; here we delete and notify
        student_user = result.student.user
        course_code = result.course.code
        result.delete()
        Notification.objects.create(
            user=student_user,
            title='Result declined',
            message=f'Your result for {course_code} was declined: {reason}',
            link='/results'
        )
        return Response({'status': 'declined'})
    except Result.DoesNotExist:
        return Response({'error': 'Result not found'}, status=404)

class NotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user).order_by('-created_at')

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'status': 'ok'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def results_pdf(request):
    """Generate a simple PDF of the logged-in student's approved results. Always returns PDF."""
    if not getattr(request.user, 'is_student', False):
        # Return a PDF with an error message instead of DRF Response to avoid 406
        from io import BytesIO
        from reportlab.pdfgen import canvas 
        from reportlab.lib.pagesizes import A4
        from .models import Student
        from .models import Result
        buffer = BytesIO()
        p = canvas.Canvas(buffer, pagesize=A4)
        p.setFont('Helvetica-Bold', 16)
        p.drawString(50, 800, 'Error: Only students can download results PDF')
        p.save()
        pdf = buffer.getvalue()
        buffer.close()
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename="results.pdf"'
        return response
    try:
        student = Student.objects.get(user=request.user)
        results = Result.objects.filter(student=student, is_approved=True).select_related('course')
    except Student.DoesNotExist:
        # Return a PDF with an error message
        from io import BytesIO
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import A4
        
        from django.http import HttpResponse
        buffer = BytesIO()
        p = canvas.Canvas(buffer, pagesize=A4)
        p.setFont('Helvetica-Bold', 16)
        p.drawString(50, 800, 'Error: Student profile not found')
        p.save()
        pdf = buffer.getvalue()
        buffer.close()
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename="results.pdf"'
        return response

    results = Result.objects.filter(student=student, is_approved=True).select_related('course')

    try:
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.units import inch
        from .models import Student 
        from django.http import HttpResponse
    except ImportError:
        buffer = BytesIO()
        p = canvas.Canvas(buffer, pagesize=A4)
        p.setFont('Helvetica-Bold', 16)
        p.drawString(50, 800, 'Error: Missing dependency: reportlab')
        p.save()
        pdf = buffer.getvalue()
        buffer.close()
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename="results.pdf"'
        return response

    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    y = height - 50
    p.setFont('Helvetica-Bold', 16)
    p.drawString(50, y, 'Plateau State University - Academic Results')
    y -= 25
    p.setFont('Helvetica', 11)
    p.drawString(50, y, f'Student: {student.user.get_full_name() or student.user.username}')
    y -= 20
    p.drawString(50, y, f'Matric No: {student.matric_no or "N/A"} | Department: {student.department}')
    y -= 20
    p.drawString(50, y, f'Level: {student.level} | CGPA: {student.calculate_cgpa()}')
    y -= 30
    p.setFont('Helvetica-Bold', 12)
    p.drawString(50, y, 'Course Code')
    p.drawString(150, y, 'Course Title')
    p.drawString(300, y, 'Units')
    p.drawString(350, y, 'Score')
    p.drawString(400, y, 'Grade')
    p.drawString(450, y, 'Session')
    p.drawString(520, y, 'Semester')
    y -= 15
    p.line(50, y, width-50, y)
    y -= 20
    p.setFont('Helvetica', 10)
    if results.exists():
        for r in results:
            if y < 80:
                p.showPage()
                y = height - 50
            p.drawString(50, y, r.course.code)
            p.drawString(150, y, r.course.title[:25] + '...' if len(r.course.title) > 25 else r.course.title)
            p.drawString(300, y, str(r.course.credit_units))
            p.drawString(350, y, str(r.score))
            p.drawString(400, y, r.grade)
            p.drawString(450, y, r.session)
            p.drawString(520, y, r.semester)
            y -= 18
    else:
        p.drawString(50, y, 'No approved results yet.')
    p.showPage()
    p.save()
    pdf = buffer.getvalue()
    buffer.close()
    response = HttpResponse(pdf, content_type='application/pdf')
    response['Content-Disposition'] = 'attachment; filename="results.pdf"'
    return response

@api_view(['POST'])
@permission_classes([AllowAny])
def staff_register(request):
    """
    Register a Lecturer or HOD using a secret registration ID (provided by admin).
    Required fields: email, username, password, department, role (lecturer/hod), reg_id
    """
    with transaction.atomic():
        email = request.data.get('email')
        username = request.data.get('username')
        password = request.data.get('password')
        department = request.data.get('department')
        role = request.data.get('role')
        reg_id = request.data.get('reg_id')
        if not all([email, username, password, department, role, reg_id]):
            return Response({'error': 'All fields are required'}, status=400)
        # Validate registration ID
        try:
            reg_obj = StaffRegistrationID.objects.select_for_update().get(reg_id=reg_id, role=role, used=False)
        except StaffRegistrationID.DoesNotExist:
            return Response({'error': 'Invalid or already used registration ID'}, status=400)
        if User.objects.filter(email=email).exists():
            return Response({'error': 'Email already exists'}, status=400)
        user = User.objects.create_user(
            email=email,
            username=username,
            password=password,
            is_lecturer=(role == 'lecturer'),
            is_hod=(role == 'hod'),
            is_student=False
        )
        if role == 'lecturer':
            Lecturer.objects.create(user=user, department=department)
        elif role == 'hod':
            HOD.objects.create(user=user, department=department)
        reg_obj.used = True
        reg_obj.used_by = user
        reg_obj.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': UserSerializer(user).data
        }, status=201)
