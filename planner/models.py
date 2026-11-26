from django.db import models
from django.contrib.auth.models import User
from curriculum.models import Subject, Topic


class StudentAvailability(models.Model):
    DAY_CHOICES = [
        (0, 'Monday'),
        (1, 'Tuesday'),
        (2, 'Wednesday'),
        (3, 'Thursday'),
        (4, 'Friday'),
        (5, 'Saturday'),
        (6, 'Sunday'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='availabilities')
    day_of_week = models.PositiveSmallIntegerField(choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    label = models.CharField(max_length=60, default='Dedicated Study Slot')
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.get_day_of_week_display()}: {self.start_time.strftime('%H:%M')} - {self.end_time.strftime('%H:%M')} ({self.label})"

    @property
    def duration_minutes(self):
        start_min = self.start_time.hour * 60 + self.start_time.minute
        end_min = self.end_time.hour * 60 + self.end_time.minute
        return max(0, end_min - start_min)


class TimetableSlot(models.Model):
    DAY_CHOICES = StudentAvailability.DAY_CHOICES

    SESSION_TYPE_CHOICES = [
        ('deep_work', 'Deep Work & Core Concepts'),
        ('revision', 'Active Recall & Spaced Revision'),
        ('practice', 'Problem Sets & Practice Quizzes'),
        ('catch_up', 'Adaptive Backlog Recovery'),
    ]

    STATUS_CHOICES = [
        ('scheduled', 'Pending'),
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('missed', 'Missed'),
        ('rescheduled', 'Rescheduled'),
    ]

    RESCHEDULE_SOURCE_CHOICES = [
        ('none', 'Not Rescheduled'),
        ('manual', 'Manual Reschedule'),
        ('ai', 'AI Advisor Reschedule'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='timetable_slots')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='schedule_slots')
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True, related_name='schedule_slots')
    day_of_week = models.PositiveSmallIntegerField(choices=DAY_CHOICES)
    date = models.DateField(null=True, blank=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    session_type = models.CharField(max_length=20, choices=SESSION_TYPE_CHOICES, default='deep_work')
    priority_score = models.FloatField(default=1.0)
    ai_rationale = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    rescheduled_by = models.CharField(max_length=20, choices=RESCHEDULE_SOURCE_CHOICES, default='none', blank=True)
    rescheduled_from_date = models.DateField(null=True, blank=True)
    rescheduled_from_time = models.TimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.get_day_of_week_display()} {self.start_time.strftime('%H:%M')} - {self.subject.code}"

    @property
    def duration_minutes(self):
        start_min = self.start_time.hour * 60 + self.start_time.minute
        end_min = self.end_time.hour * 60 + self.end_time.minute
        return max(0, end_min - start_min)


class AdaptivePlanLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='adaptive_logs')
    reason = models.CharField(max_length=250)
    missed_sessions_count = models.PositiveIntegerField(default=0)
    rescheduled_sessions_count = models.PositiveIntegerField(default=0)
    summary = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Adaptive Reschedule ({self.created_at.strftime('%Y-%m-%d %H:%M')})"
