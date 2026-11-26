from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from curriculum.models import Subject


class Task(models.Model):
    TASK_TYPE_CHOICES = [
        ('assignment', 'Assignment'),
        ('project', 'Project'),
        ('lab_report', 'Lab Work'),
        ('reading', 'Reading'),
        ('exam_prep', 'Exam Prep'),
        ('other', 'Other'),
    ]

    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]

    STATUS_CHOICES = [
        ('todo', 'To Do'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='academic_tasks')
    subject = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    task_type = models.CharField(max_length=20, choices=TASK_TYPE_CHOICES, default='assignment')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    is_urgent = models.BooleanField(default=False, help_text='Urgent (Demands immediate action)')
    is_important = models.BooleanField(default=True, help_text='Important (Contributes directly to long-term academic goals)')
    due_date = models.DateTimeField()
    estimated_minutes = models.PositiveIntegerField(default=60)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='todo')
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['due_date', '-priority']

    def __str__(self):
        return f"{self.title} (Due: {self.due_date.strftime('%b %d')})"

    @property
    def is_overdue(self):
        if self.status != 'completed' and self.due_date < timezone.now():
            return True
        return False

    @property
    def hours_left(self):
        delta = self.due_date - timezone.now()
        return round(delta.total_seconds() / 3600, 1)

    @property
    def eisenhower_quadrant(self):
        if self.is_important and self.is_urgent:
            return 'Q1'  # Do First (Urgent & Important)
        elif self.is_important and not self.is_urgent:
            return 'Q2'  # Schedule / Plan (Not Urgent & Important)
        elif not self.is_important and self.is_urgent:
            return 'Q3'  # Delegate / Fast-Track (Urgent & Not Important)
        else:
            return 'Q4'  # Eliminate / Backlog (Not Urgent & Not Important)


class SubTask(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='subtasks')
    title = models.CharField(max_length=200)
    is_completed = models.BooleanField(default=False)

    def __str__(self):
        return f"[{'X' if self.is_completed else ' '}] {self.title}"
