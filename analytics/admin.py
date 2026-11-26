from django.contrib import admin
from .models import Notification, AcademicGoal


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'notification_type', 'is_read', 'created_at')
    list_filter = ('notification_type', 'is_read', 'created_at')
    search_fields = ('title', 'message', 'user__username')


@admin.register(AcademicGoal)
class AcademicGoalAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'target_weekly_hours', 'target_exam_score', 'is_active')
