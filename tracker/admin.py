from django.contrib import admin
from .models import StudySession, DistractionLog, StudyStreak


class DistractionInline(admin.TabularInline):
    model = DistractionLog
    extra = 1


@admin.register(StudySession)
class StudySessionAdmin(admin.ModelAdmin):
    list_display = ('user', 'subject', 'start_time', 'duration_minutes', 'productivity_rating', 'distraction_count', 'session_mode')
    list_filter = ('productivity_rating', 'session_mode', 'start_time')
    search_fields = ('user__username', 'subject__code', 'notes')
    inlines = [DistractionInline]


@admin.register(StudyStreak)
class StudyStreakAdmin(admin.ModelAdmin):
    list_display = ('user', 'current_streak', 'longest_streak', 'total_hours', 'last_study_date')
