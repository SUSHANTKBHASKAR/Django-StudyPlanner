import datetime
from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from curriculum.models import Subject, Topic


class RevisionTopic(models.Model):
    """
    Module 7: Core Revision Topic tracking for students.
    Links directly to syllabus topics, tracks spaced repetition intervals,
    confidence ratings, and overdue status.
    """
    STATUS_CHOICES = [
        ('not_started', 'Not Started'),
        ('scheduled', 'Scheduled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('overdue', 'Overdue'),
    ]

    CONFIDENCE_CHOICES = [
        ('low', 'Low — I need more practice'),
        ('medium', 'Medium — I understand some concepts'),
        ('high', 'High — I understand this topic well'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='revision_topics')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='revision_topics')
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='revision_topics')
    custom_title = models.CharField(max_length=200, blank=True, default='')

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='not_started')
    confidence_level = models.CharField(max_length=10, choices=CONFIDENCE_CHOICES, blank=True, default='')
    revision_count = models.PositiveIntegerField(default=0)
    last_revised_date = models.DateField(null=True, blank=True)
    next_revision_date = models.DateField(null=True, blank=True)
    total_time_minutes = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['next_revision_date', '-updated_at', 'id']
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'topic'],
                condition=models.Q(topic__isnull=False),
                name='unique_user_syllabus_revision_topic'
            )
        ]

    def __str__(self):
        title = self.topic.title if self.topic else (self.custom_title or 'Untitled Topic')
        return f"{self.user.username} - {self.subject.code}: {title} (Rev #{self.revision_count})"

    @property
    def display_title(self):
        if self.topic:
            return self.topic.title
        return self.custom_title or 'Untitled Revision Topic'

    @property
    def display_unit(self):
        if self.topic and self.topic.chapter:
            return self.topic.chapter.title
        return 'General Syllabus'

    @property
    def is_overdue(self):
        if not self.next_revision_date:
            return False
        return self.next_revision_date < timezone.localdate() and self.status != 'completed'

    def update_dynamic_status(self):
        """Refreshes status based on dates."""
        today = timezone.localdate()
        if self.next_revision_date and self.next_revision_date < today and self.status not in ['completed']:
            if self.status != 'overdue':
                self.status = 'overdue'
                self.save(update_fields=['status'])
        elif self.status == 'overdue' and self.next_revision_date and self.next_revision_date >= today:
            self.status = 'scheduled'
            self.save(update_fields=['status'])

    def calculate_next_interval_days(self, confidence=None):
        """
        Adaptive Spaced Repetition Scheduling:
        - 1st revision: 1 day
        - 2nd revision: 3 days
        - 3rd revision: 7 days
        - 4th+ revision: 14 days
        Adjusted by confidence rating:
        - Low: 1 day (urgent reinforcement)
        - Medium: 3 days (moderate retention)
        - High: 7 days (strong retention, up to 14 days)
        """
        conf = confidence or self.confidence_level or 'medium'
        rev_num = self.revision_count + 1

        if conf == 'low':
            return 1
        elif conf == 'medium':
            if rev_num <= 1:
                return 1
            elif rev_num == 2:
                return 3
            else:
                return 5
        else:  # 'high'
            if rev_num <= 1:
                return 3
            elif rev_num == 2:
                return 7
            else:
                return 14


class RevisionSession(models.Model):
    """
    History log of every completed revision session.
    Preserves revision history across spaced iterations.
    """
    CONFIDENCE_CHOICES = [
        ('low', 'Low — I need more practice'),
        ('medium', 'Medium — I understand some concepts'),
        ('high', 'High — I understand this topic well'),
    ]

    revision_topic = models.ForeignKey(RevisionTopic, on_delete=models.CASCADE, related_name='sessions')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='revision_sessions')
    revision_number = models.PositiveIntegerField(default=1)
    session_date = models.DateField(default=timezone.localdate)
    duration_minutes = models.PositiveIntegerField(default=15)
    confidence_rating = models.CharField(max_length=10, choices=CONFIDENCE_CHOICES, default='medium')
    notes = models.TextField(blank=True, default='')
    key_points = models.TextField(blank=True, default='')
    completed_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-completed_at']

    def __str__(self):
        return f"Session #{self.revision_number} for {self.revision_topic} ({self.duration_minutes}m)"


class RevisionSchedule(models.Model):
    """
    Tracks scheduled and rescheduled revision deadlines.
    """
    revision_topic = models.ForeignKey(RevisionTopic, on_delete=models.CASCADE, related_name='schedules')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='revision_schedules')
    scheduled_date = models.DateField()
    interval_days = models.PositiveIntegerField(default=1)
    is_completed = models.BooleanField(default=False)
    rescheduled_from = models.DateField(null=True, blank=True)
    reason = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['scheduled_date', 'id']

    def __str__(self):
        return f"{self.revision_topic.display_title} on {self.scheduled_date}"


class RevisionNote(models.Model):
    """
    Personal and AI-generated structured notes for a revision topic.
    """
    revision_topic = models.ForeignKey(RevisionTopic, on_delete=models.CASCADE, related_name='notes')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='revision_notes')
    title = models.CharField(max_length=200, default='Revision Notes')
    overview = models.TextField(blank=True, default='')
    definitions = models.TextField(blank=True, default='')
    key_concepts = models.TextField(blank=True, default='')
    formulas_or_code = models.TextField(blank=True, default='')
    examples = models.TextField(blank=True, default='')
    exam_tips = models.TextField(blank=True, default='')
    content = models.TextField(blank=True, default='')
    is_ai_generated = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.title} - {self.revision_topic.display_title}"


class Flashcard(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='flashcards')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='flashcards')
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True, related_name='flashcards')
    revision_topic = models.ForeignKey(RevisionTopic, on_delete=models.CASCADE, null=True, blank=True, related_name='flashcards')
    front_prompt = models.TextField(help_text='Front: Question, concept, or formula')
    back_answer = models.TextField(help_text='Back: Answer, derivation, or explanation')
    difficulty = models.CharField(max_length=10, choices=[('easy', 'Easy'), ('medium', 'Medium'), ('hard', 'Hard')], default='medium')
    is_known = models.BooleanField(default=False)
    interval_days = models.PositiveIntegerField(default=1)
    ease_factor = models.FloatField(default=2.5)
    repetitions = models.PositiveIntegerField(default=0)
    next_review_date = models.DateField(default=timezone.localdate)
    last_reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['next_review_date', 'id']

    def __str__(self):
        return f"{self.subject.code} - {self.front_prompt[:40]}"

    @property
    def is_due(self):
        return self.next_review_date <= timezone.localdate()

    def process_review(self, rating):
        today = timezone.localdate()
        self.last_reviewed_at = timezone.now()

        if rating == 1:
            self.repetitions = 0
            self.interval_days = 1
        elif rating == 2:
            self.repetitions += 1
            self.interval_days = max(1, int(self.interval_days * 1.2))
            self.ease_factor = max(1.3, self.ease_factor - 0.15)
        elif rating == 3:
            self.repetitions += 1
            if self.repetitions == 1:
                self.interval_days = 1
            elif self.repetitions == 2:
                self.interval_days = 3
            else:
                self.interval_days = int(self.interval_days * self.ease_factor)
        elif rating == 4:
            self.repetitions += 1
            if self.repetitions == 1:
                self.interval_days = 3
            elif self.repetitions == 2:
                self.interval_days = 7
            else:
                self.interval_days = int(self.interval_days * self.ease_factor * 1.3)
            self.ease_factor += 0.15

        self.next_review_date = today + datetime.timedelta(days=self.interval_days)
        self.save()


class Quiz(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_quizzes', null=True, blank=True)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='quizzes')
    topic = models.ForeignKey(Topic, on_delete=models.SET_NULL, null=True, blank=True, related_name='quizzes')
    revision_topic = models.ForeignKey(RevisionTopic, on_delete=models.SET_NULL, null=True, blank=True, related_name='quizzes')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    difficulty = models.CharField(max_length=10, choices=[('easy', 'Easy'), ('medium', 'Medium'), ('hard', 'Hard')], default='medium')
    time_limit_minutes = models.PositiveIntegerField(default=10)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Quizzes'

    def __str__(self):
        return f"{self.subject.code}: {self.title}"

    @property
    def question_count(self):
        return self.questions.count()


class Question(models.Model):
    OPTION_CHOICES = [
        ('A', 'Option A'),
        ('B', 'Option B'),
        ('C', 'Option C'),
        ('D', 'Option D'),
    ]

    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    prompt = models.TextField()
    option_a = models.CharField(max_length=255)
    option_b = models.CharField(max_length=255)
    option_c = models.CharField(max_length=255)
    option_d = models.CharField(max_length=255)
    correct_option = models.CharField(max_length=1, choices=OPTION_CHOICES)
    explanation = models.TextField(blank=True, help_text='Why this answer is correct')

    def __str__(self):
        return f"Q: {self.prompt[:50]}"


class QuizResult(models.Model):
    """Direct representation of QUIZ_RESULT in ER Diagram."""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='quiz_results')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='results')
    score = models.PositiveIntegerField(default=0)
    total_questions = models.PositiveIntegerField(default=0)
    percentage = models.FloatField(default=0.0)
    passed = models.BooleanField(default=True)
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-completed_at']

    def __str__(self):
        return f"{self.user.username} - {self.quiz.title}: {self.percentage}%"


# Alias for backwards compatibility
QuizAttempt = QuizResult
