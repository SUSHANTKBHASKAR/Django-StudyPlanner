from django.contrib import admin
from .models import StudentProfile


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'course_name', 'academic_year', 'semester', 'target_gpa', 'daily_study_goal_hours', 'peak_productivity_time', 'learning_style')
    list_filter = ('academic_year', 'peak_productivity_time', 'learning_style', 'procrastination_tendency')
    search_fields = ('user__username', 'user__email', 'course_name', 'institution')
