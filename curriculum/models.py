from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class Subject(models.Model):
    DIFFICULTY_CHOICES = [
        (1, '1 - Easy / Introductory'),
        (2, '2 - Moderate'),
        (3, '3 - Intermediate / Standard'),
        (4, '4 - Difficult / Intensive'),
        (5, '5 - Very Challenging / Heavy Math/Code'),
    ]

    IMPORTANCE_CHOICES = [
        (1, '1 - Low (Audit / Minor)'),
        (2, '2 - Medium-Low (General Elective)'),
        (3, '3 - Medium (Core Departmental)'),
        (4, '4 - High (Prerequisite / High Credits)'),
        (5, '5 - Critical (Final Thesis / Major Exam)'),
    ]

    COLOR_CHOICES = [
        ('#4F46E5', 'Indigo'),
        ('#7C3AED', 'Violet'),
        ('#0284C7', 'Sky Blue'),
        ('#059669', 'Emerald'),
        ('#0D9488', 'Teal'),
        ('#16A34A', 'Green'),
        ('#D97706', 'Amber'),
        ('#E11D48', 'Rose'),
        ('#9333EA', 'Purple'),
        ('#475569', 'Slate'),
    ]

    CATEGORY_CHOICES = [
        ('technical', 'Technical & Computer Science'),
        ('aptitude', 'Aptitude & Analytical Skills'),
        ('mathematics', 'Mathematics & Statistics'),
        ('engineering', 'Core Engineering'),
        ('management', 'Management & Business Studies'),
        ('humanities', 'Humanities & Social Sciences'),
        ('science', 'Natural & Applied Sciences'),
        ('language', 'Language & Communication Skills'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='subjects')
    name = models.CharField(max_length=150, help_text='e.g. Data Structures and Algorithms')
    code = models.CharField(max_length=30, blank=True, help_text='e.g. CS201 (Optional - auto-assigned if blank)')
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='technical', blank=True)
    semester = models.PositiveSmallIntegerField(default=1, null=True, blank=True, help_text='Academic Semester (1 to 12)')
    academic_year = models.CharField(max_length=50, blank=True, default='', help_text='Academic Year, e.g. 2026-2027 or Year 1/2/3/4')
    university = models.CharField(max_length=150, blank=True, default='', help_text='University or Educational Institution')
    credit_hours = models.PositiveSmallIntegerField(default=4)
    difficulty = models.PositiveSmallIntegerField(choices=DIFFICULTY_CHOICES, default=3)
    importance = models.PositiveSmallIntegerField(choices=IMPORTANCE_CHOICES, default=4)
    exam_date = models.DateField(null=True, blank=True)
    color = models.CharField(max_length=30, choices=COLOR_CHOICES, default='#4F46E5', blank=True)
    target_grade = models.CharField(max_length=5, default='A')
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-importance', '-difficulty', 'name']

    def __str__(self):
        return f"{self.code} - {self.name}"

    @property
    def total_topics_count(self):
        return Topic.objects.filter(models.Q(chapter__subject=self) | models.Q(subject=self)).distinct().count()

    @property
    def completed_topics_count(self):
        return Topic.objects.filter(models.Q(chapter__subject=self) | models.Q(subject=self), is_completed=True).distinct().count()

    @property
    def progress_percentage(self):
        total = self.total_topics_count
        if total == 0:
            return 0
        return round((self.completed_topics_count / total) * 100)

    @property
    def days_until_exam(self):
        if not self.exam_date:
            return None
        today = timezone.localdate()
        delta = (self.exam_date - today).days
        return delta

    @property
    def ai_priority_score(self):
        days = self.days_until_exam
        if days is not None:
            if days <= 0:
                exam_urgency = 5.0
            elif days <= 3:
                exam_urgency = 4.8
            elif days <= 7:
                exam_urgency = 4.2
            elif days <= 14:
                exam_urgency = 3.5
            elif days <= 30:
                exam_urgency = 2.5
            else:
                exam_urgency = 1.5
        else:
            exam_urgency = 2.5

        syllabus_gap_multiplier = (100 - self.progress_percentage) / 100.0
        score = (0.35 * self.difficulty) + (0.30 * self.importance) + (0.20 * exam_urgency) + (0.15 * (syllabus_gap_multiplier * 5))
        return round(score, 2)


class Chapter(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='chapters')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='', help_text='Unit overview and scope')
    order = models.PositiveSmallIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return f"{self.subject.code} - Ch.{self.order}: {self.title}"

    @property
    def total_topics_count(self):
        return self.topics.count()

    @property
    def completed_topics_count(self):
        return self.topics.filter(is_completed=True).count()

    @property
    def progress_percentage(self):
        total = self.total_topics_count
        if total == 0:
            return 0
        return round((self.completed_topics_count / total) * 100)


class Topic(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='topics_direct', null=True, blank=True)
    chapter = models.ForeignKey(Chapter, on_delete=models.CASCADE, related_name='topics', null=True, blank=True)
    title = models.CharField(max_length=200)
    estimated_minutes = models.PositiveIntegerField(default=45, help_text='Estimated study duration in minutes')
    mastery_level = models.PositiveSmallIntegerField(default=0, help_text='Self-evaluation mastery 0-100%')
    is_completed = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    last_studied_at = models.DateTimeField(null=True, blank=True)
    revision_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['id']

    def __str__(self):
        code = self.subject.code if self.subject else (self.chapter.subject.code if self.chapter else '')
        return f"{code}: {self.title}"

    def save(self, *args, **kwargs):
        if self.chapter and not self.subject:
            self.subject = self.chapter.subject
        super().save(*args, **kwargs)


class SyllabusDocument(models.Model):
    DOCUMENT_TYPES = [
        ('pdf', 'PDF Document'),
        ('image', 'Image File'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='syllabus_documents')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='documents', null=True, blank=True)
    file = models.FileField(upload_to='syllabus_uploads/')
    file_name = models.CharField(max_length=255)
    file_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES, default='pdf')
    file_size_bytes = models.PositiveIntegerField(default=0)
    extracted_text = models.TextField(blank=True)
    parsed_data = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.file_name}"


class CourseVerification(models.Model):
    STATUS_CHOICES = [
        ('valid', 'Valid / Recognized'),
        ('uncertain', 'Uncertain / Plausible (Pending Review)'),
        ('invalid', 'Invalid / Rejected'),
        ('student_confirmed', 'Student Confirmed (Awaiting Audit)'),
        ('admin_verified', 'Admin Verified'),
    ]

    VERIFICATION_SOURCES = [
        ('database_match', 'Existing Database Record'),
        ('degree_catalog', 'Standard Academic Degree & Discipline Catalog'),
        ('course_code', 'Standard University Course Code Pattern'),
        ('ai', 'AI Language Model Analysis'),
        ('heuristic', 'Academic Linguistic & Plausibility Heuristic'),
        ('student', 'Student Self-Confirmation'),
        ('admin', 'Administrator Action'),
    ]

    course_name = models.CharField(max_length=150, help_text="Original course title as entered by student")
    normalized_name = models.CharField(max_length=150, db_index=True, help_text="Normalized lowercase representation for matching")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='uncertain', db_index=True)
    confidence_score = models.FloatField(default=1.0, help_text="Verification confidence score (0.0 - 1.0)")
    verification_source = models.CharField(max_length=50, choices=VERIFICATION_SOURCES, default='heuristic')
    reason = models.TextField(blank=True, help_text="AI or heuristic explanation for verification outcome")
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='course_verifications')
    subject = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True, related_name='verifications')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['normalized_name', 'status']),
        ]

    def __str__(self):
        return f"{self.course_name} ({self.status}) - {self.verification_source}"

