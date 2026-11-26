from django.db import models
from django.contrib.auth.models import User


class AIRecommendation(models.Model):
    CATEGORY_CHOICES = [
        ('strategy', 'Pedagogical Strategy & Technique'),
        ('procrastination_alert', 'Anti-Procrastination Intervention'),
        ('schedule_advice', 'Schedule Optimization Advice'),
        ('exam_countdown', 'High-Stakes Exam Countdown'),
        ('burnout_prevention', 'Cognitive Load & Burnout Alert'),
    ]

    PRIORITY_CHOICES = [
        ('high', 'High Priority'),
        ('medium', 'Medium Priority'),
        ('low', 'Tip / Suggestion'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_recommendations')
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='strategy')
    title = models.CharField(max_length=200)
    content = models.TextField()
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    action_url = models.CharField(max_length=200, blank=True)
    action_label = models.CharField(max_length=60, blank=True)
    is_dismissed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.category}] {self.title}"


class ChatMessage(models.Model):
    SENDER_CHOICES = [
        ('user', 'Student'),
        ('ai', 'AI Academic Advisor'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chat_messages')
    sender = models.CharField(max_length=10, choices=SENDER_CHOICES)
    message = models.TextField()
    session_id = models.CharField(max_length=64, default='default', db_index=True)
    session_title = models.CharField(max_length=150, default='New Chat')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"{self.sender}: {self.message[:40]}"
