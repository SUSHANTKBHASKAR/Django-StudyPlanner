from django.contrib import admin
from .models import StudentAvailability, TimetableSlot, AdaptivePlanLog


@admin.register(StudentAvailability)
class StudentAvailabilityAdmin(admin.ModelAdmin):
    list_display = ('user', 'day_of_week', 'start_time', 'end_time', 'label', 'is_active')
    list_filter = ('day_of_week', 'is_active')
    search_fields = ('user__username', 'label')


@admin.register(TimetableSlot)
class TimetableSlotAdmin(admin.ModelAdmin):
    list_display = ('user', 'day_of_week', 'start_time', 'end_time', 'subject', 'session_type', 'status', 'priority_score')
    list_filter = ('day_of_week', 'session_type', 'status')
    search_fields = ('user__username', 'subject__name', 'subject__code')


@admin.register(AdaptivePlanLog)
class AdaptivePlanLogAdmin(admin.ModelAdmin):
    list_display = ('user', 'reason', 'missed_sessions_count', 'rescheduled_sessions_count', 'created_at')
    list_filter = ('created_at',)
