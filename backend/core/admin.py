from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Student, Lecturer, HOD, Course, Result, Payment, Hostel, Biodata, StaffRegistrationID

class UserAdmin(BaseUserAdmin):
    def has_add_permission(self, request):
        return False  # Disable adding users from admin

admin.site.register(User, UserAdmin)
admin.site.register(Student)
admin.site.register(Lecturer)
admin.site.register(HOD)
admin.site.register(Course)
admin.site.register(Result)
admin.site.register(Payment)
admin.site.register(Hostel)
admin.site.register(Biodata)
admin.site.register(StaffRegistrationID)



