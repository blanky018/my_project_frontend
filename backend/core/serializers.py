from rest_framework import serializers
from .models import User, Student, Lecturer, HOD, Course, Result, Payment, Hostel, Biodata, StaffRegistrationID, Notification

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_student', 'is_lecturer', 'is_hod']

class HostelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hostel
        fields = '__all__'

class StudentSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    hostel = HostelSerializer(read_only=True)
    cgpa = serializers.SerializerMethodField()
    biodata = serializers.SerializerMethodField()
    
    class Meta:
        model = Student
        fields = '__all__'
    
    def get_cgpa(self, obj):
        return obj.calculate_cgpa()

    def get_biodata(self, obj):
        try:
            bio = obj.biodata
        except Exception:
            bio = None
        return BiodataSerializer(bio).data if bio else None

class LecturerSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    class Meta:
        model = Lecturer
        fields = '__all__'

class HODSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    class Meta:
        model = HOD
        fields = '__all__'

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'

class CourseUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['code', 'title', 'semester', 'level', 'department', 'credit_units']

class ResultSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    course_code = serializers.CharField(source='course.code', read_only=True)
    credit_units = serializers.IntegerField(source='course.credit_units', read_only=True)
    
    class Meta:
        model = Result
        fields = '__all__'

class ResultUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Result
        fields = ['student', 'course', 'score', 'grade', 'session', 'semester']

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'

class BiodataSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    
    class Meta:
        model = Biodata
        fields = ['id',  'student_name', 'nationality', 'state', 'lga', 'date_of_birth', 'passport']

class StaffRegistrationIDSerializer(serializers.ModelSerializer):
    class Meta:
        model = StaffRegistrationID
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'

class BulkResultUploadSerializer(serializers.Serializer):
    results = ResultUploadSerializer(many=True)