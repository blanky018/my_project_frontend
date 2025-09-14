from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StudentViewSet, LecturerViewSet, HODViewSet, CourseViewSet, ResultViewSet, PaymentViewSet, HostelViewSet, BiodataViewSet,
    signup, login, logout, password_reset, get_profile, lecturer_course_upload, lecturer_result_upload, lecturer_result_upload_bulk,
    hod_pending_approvals, hod_course_approval, hod_course_decline, hod_result_approval, hod_result_decline, staff_register, NotificationViewSet, results_pdf
)

router = DefaultRouter()
router.register(r'students', StudentViewSet)
router.register(r'lecturers', LecturerViewSet)
router.register(r'hods', HODViewSet)
router.register(r'courses', CourseViewSet)
router.register(r'results', ResultViewSet)
router.register(r'payments', PaymentViewSet)
router.register(r'hostels', HostelViewSet)
router.register(r'biodata', BiodataViewSet)
router.register(r'notifications', NotificationViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
    path('api/signup/', signup),
    path('api/login/', login),
    path('api/logout/', logout),
    path('api/password-reset/', password_reset),
    path('api/profile/', get_profile),
    # Lecturer specific endpoints
    path('api/lecturer/course/upload/', lecturer_course_upload),
    path('api/lecturer/result/upload/', lecturer_result_upload),
    path('api/lecturer/result/upload-bulk/', lecturer_result_upload_bulk),
    
    # HOD specific endpoints
    path('api/hod/pending-approvals/', hod_pending_approvals),
    path('api/hod/course/<int:course_id>/approve/', hod_course_approval),
    path('api/hod/course/<int:course_id>/decline/', hod_course_decline),
    path('api/hod/result/<int:result_id>/approve/', hod_result_approval),
    path('api/hod/result/<int:result_id>/decline/', hod_result_decline),

    # Staff registration endpoint
    path('api/staff-register/', staff_register),
    path('api/results-pdf/', results_pdf),
    
    # DRF action routes are still available:
    # POST /api/courses/upload/
    # POST /api/courses/{id}/approve/
    # POST /api/results/upload/
    # POST /api/results/{id}/approve/
]
