from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver


class StudentProfile(models.Model):
    YEAR_CHOICES = [
        ('1', '1st Year (Freshman)'),
        ('2', '2nd Year (Sophomore)'),
        ('3', '3rd Year (Junior)'),
        ('4', '4th Year (Senior)'),
        ('grad', 'Graduate / Masters'),
    ]

    PRODUCTIVITY_CHOICES = [
        ('morning', 'Morning Peak (6:00 AM - 12:00 PM)'),
        ('afternoon', 'Afternoon Peak (12:00 PM - 5:00 PM)'),
        ('evening', 'Evening Peak (5:00 PM - 9:00 PM)'),
        ('night', 'Night Owl Peak (9:00 PM - 2:00 AM)'),
    ]

    LEARNING_STYLE_CHOICES = [
        ('visual', 'Visual (Mind Maps, Diagrams, Visualizations)'),
        ('auditory', 'Auditory (Feynman Technique, Audio Recaps)'),
        ('reading_writing', 'Reading & Writing (Structured Notes, Flashcards)'),
        ('kinesthetic', 'Kinesthetic (Active Recall, Practice Problems, Labs)'),
    ]

    PROCRASTINATION_CHOICES = [
        ('low', 'Low (High natural focus)'),
        ('medium', 'Moderate (Prone to distractions on tough subjects)'),
        ('high', 'High (Requires strict Pomodoro & gamified micro-milestones)'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    course_name = models.CharField(max_length=150, blank=True, default='', help_text='Degree / Major')
    institution = models.CharField(max_length=200, blank=True, default='', help_text='College / University')
    academic_year = models.CharField(max_length=10, choices=YEAR_CHOICES, blank=True, default='')
    semester = models.PositiveSmallIntegerField(null=True, blank=True, default=None)
    target_gpa = models.DecimalField(max_digits=3, decimal_places=2, null=True, blank=True, default=None, help_text='Target GPA')
    daily_study_goal_hours = models.DecimalField(max_digits=4, decimal_places=1, null=True, blank=True, default=3.0, help_text='Target hours of dedicated study per day')
    peak_productivity_time = models.CharField(max_length=20, choices=PRODUCTIVITY_CHOICES, default='morning')
    learning_style = models.CharField(max_length=20, choices=LEARNING_STYLE_CHOICES, default='visual')
    procrastination_tendency = models.CharField(max_length=10, choices=PROCRASTINATION_CHOICES, default='medium')
    bio = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} ({self.course_name})"


@receiver(post_save, sender=User)
def create_or_update_student_profile(sender, instance, created, **kwargs):
    if created:
        StudentProfile.objects.create(user=instance)
    else:
        if hasattr(instance, 'profile'):
            instance.profile.save()
