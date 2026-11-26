from django.db import models
from django.contrib.auth.models import User


class Notification(models.Model):
    TYPE_CHOICES = [
        ('deadline', 'Impending Assignment Deadline'),
        ('reminder', 'Scheduled Focus Session'),
        ('schedule_alert', 'Schedule Disruption / Catch-Up Required'),
        ('streak_alert', 'Streak & Consistency Milestone'),
        ('ai_alert', 'AI Study Recommendation'),
        ('achievement', 'Academic Achievement Unlocked'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='reminder')
    link = models.CharField(max_length=200, blank=True, default='')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - [{self.notification_type}] {self.title}"


class AcademicGoal(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='goals')
    title = models.CharField(max_length=200, default='Weekly Study Target')
    target_weekly_hours = models.FloatField(default=20.0)
    target_exam_score = models.FloatField(default=90.0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.target_weekly_hours} hrs/wk)"
