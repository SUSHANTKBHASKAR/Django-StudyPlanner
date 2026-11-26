from rest_framework import serializers
from django.contrib.auth.models import User
from accounts.models import StudentProfile
from curriculum.models import Subject, Chapter, Topic, SyllabusDocument
from planner.models import StudentAvailability, TimetableSlot, AdaptivePlanLog
from tasks.models import Task, SubTask
from tracker.models import StudySession, StudyLog, DistractionLog, StudyStreak
from quizzes.models import (
    Flashcard, Quiz, Question, QuizResult,
    RevisionTopic, RevisionSession, RevisionSchedule, RevisionNote
)
from ai_assistant.models import AIRecommendation, ChatMessage
from analytics.models import Notification, AcademicGoal


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


class StudentProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    academic_year_display = serializers.CharField(source='get_academic_year_display', read_only=True)
    peak_productivity_display = serializers.CharField(source='get_peak_productivity_time_display', read_only=True)
    learning_style_display = serializers.CharField(source='get_learning_style_display', read_only=True)
    procrastination_display = serializers.CharField(source='get_procrastination_tendency_display', read_only=True)

    class Meta:
        model = StudentProfile
        fields = '__all__'


class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = '__all__'


class ChapterSerializer(serializers.ModelSerializer):
    topics = TopicSerializer(many=True, read_only=True)

    class Meta:
        model = Chapter
        fields = '__all__'


class SyllabusDocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = SyllabusDocument
        fields = ['id', 'subject', 'file', 'file_name', 'file_type', 'file_size_bytes', 'file_url', 'created_at']

    def get_file_url(self, obj):
        if obj.file:
            return obj.file.url
        return None


class SubjectSerializer(serializers.ModelSerializer):
    chapters = ChapterSerializer(many=True, read_only=True)
    documents = SyllabusDocumentSerializer(many=True, read_only=True)
    progress_percentage = serializers.IntegerField(read_only=True)
    days_until_exam = serializers.IntegerField(read_only=True)
    ai_priority_score = serializers.FloatField(read_only=True)
    total_topics_count = serializers.IntegerField(read_only=True)
    completed_topics_count = serializers.IntegerField(read_only=True)
    color = serializers.CharField(max_length=30, required=False, default='#4F46E5')
    exam_date = serializers.DateField(required=False, allow_null=True)
    academic_year = serializers.CharField(max_length=50, required=False, allow_blank=True, default='')

    class Meta:
        model = Subject
        fields = '__all__'


class StudentAvailabilitySerializer(serializers.ModelSerializer):
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)
    duration_minutes = serializers.IntegerField(read_only=True)

    class Meta:
        model = StudentAvailability
        fields = '__all__'


class TimetableSlotSerializer(serializers.ModelSerializer):
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    difficulty = serializers.IntegerField(source='subject.difficulty', read_only=True)
    topic_title = serializers.CharField(source='topic.title', read_only=True)
    chapter_title = serializers.SerializerMethodField()
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)
    session_type_display = serializers.CharField(source='get_session_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    duration_minutes = serializers.IntegerField(read_only=True)
    formatted_date = serializers.SerializerMethodField()
    is_past = serializers.SerializerMethodField()
    is_rescheduled = serializers.SerializerMethodField()
    rescheduled_by_display = serializers.SerializerMethodField()
    formatted_rescheduled_from = serializers.SerializerMethodField()
    is_locked = serializers.SerializerMethodField()

    class Meta:
        model = TimetableSlot
        fields = '__all__'
        extra_kwargs = {
            'user': {'required': False}
        }

    def get_chapter_title(self, obj):
        if obj.topic and obj.topic.chapter:
            return obj.topic.chapter.title
        return ''

    def get_formatted_date(self, obj):
        if obj.date:
            return obj.date.strftime('%b %d, %Y')
        return ''

    def get_is_past(self, obj):
        from django.utils import timezone
        if not obj.date:
            return False
        today = timezone.localdate()
        if obj.date < today:
            return True
        elif obj.date == today:
            now_t = timezone.localtime().time()
            return obj.end_time < now_t
        return False

    def get_is_rescheduled(self, obj):
        return obj.rescheduled_by in ['manual', 'ai'] or obj.status == 'rescheduled'

    def get_rescheduled_by_display(self, obj):
        if obj.rescheduled_by == 'ai':
            return 'AI Advisor'
        elif obj.rescheduled_by == 'manual':
            return 'Manual (You)'
        elif obj.status == 'rescheduled':
            return 'Rescheduled'
        return ''

    def get_formatted_rescheduled_from(self, obj):
        if obj.rescheduled_from_date:
            return obj.rescheduled_from_date.strftime('%a, %b %d')
        return ''

    def get_is_locked(self, obj):
        return obj.status == 'completed'


class SubTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubTask
        fields = '__all__'


class TaskSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)
    subtasks = SubTaskSerializer(many=True, read_only=True)
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    task_type_display = serializers.CharField(source='get_task_type_display', read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    hours_left = serializers.FloatField(read_only=True)
    eisenhower_quadrant = serializers.CharField(read_only=True)

    class Meta:
        model = Task
        fields = '__all__'
        read_only_fields = ('user', 'completed_at', 'created_at')


class DistractionLogSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = DistractionLog
        fields = '__all__'


class StudySessionSerializer(serializers.ModelSerializer):
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    task_title = serializers.CharField(source='task.title', read_only=True)
    topic_title = serializers.CharField(source='topic.title', read_only=True)
    distractions = DistractionLogSerializer(many=True, read_only=True)

    class Meta:
        model = StudySession
        fields = '__all__'


class FocusSessionSerializer(serializers.ModelSerializer):
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    task_title = serializers.CharField(source='task.title', read_only=True)
    task_priority = serializers.CharField(source='task.priority', read_only=True)
    session_type_display = serializers.CharField(source='get_session_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    elapsed_seconds = serializers.SerializerMethodField()
    remaining_seconds = serializers.SerializerMethodField()
    distractions = DistractionLogSerializer(many=True, read_only=True)

    class Meta:
        model = StudySession
        fields = [
            'id', 'user', 'subject', 'subject_code', 'subject_name', 'subject_color',
            'task', 'task_title', 'task_priority', 'topic',
            'session_type', 'session_type_display', 'status', 'status_display',
            'planned_duration', 'actual_duration', 'duration_minutes', 'planned_minutes',
            'start_time', 'end_time', 'target_end_time', 'paused_at',
            'accumulated_seconds', 'elapsed_seconds', 'remaining_seconds',
            'productivity_rating', 'distraction_count', 'distractions', 'notes',
            'created_at'
        ]
        read_only_fields = ['user', 'created_at']

    def get_elapsed_seconds(self, obj):
        return obj.calculate_current_elapsed()

    def get_remaining_seconds(self, obj):
        return obj.calculate_remaining_seconds()


class StudyLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudyLog
        fields = '__all__'


class StudyStreakSerializer(serializers.ModelSerializer):
    total_hours = serializers.FloatField(read_only=True)

    class Meta:
        model = StudyStreak
        fields = '__all__'


class FlashcardSerializer(serializers.ModelSerializer):
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    is_due = serializers.BooleanField(read_only=True)

    class Meta:
        model = Flashcard
        fields = '__all__'


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'prompt', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_option', 'explanation']


class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    question_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Quiz
        fields = '__all__'


class QuizResultSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    subject_code = serializers.CharField(source='quiz.subject.code', read_only=True)

    class Meta:
        model = QuizResult
        fields = '__all__'


class RevisionNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = RevisionNote
        fields = '__all__'


class RevisionSessionSerializer(serializers.ModelSerializer):
    topic_title = serializers.CharField(source='revision_topic.display_title', read_only=True)
    subject_code = serializers.CharField(source='revision_topic.subject.code', read_only=True)

    class Meta:
        model = RevisionSession
        fields = '__all__'


class RevisionScheduleSerializer(serializers.ModelSerializer):
    topic_title = serializers.CharField(source='revision_topic.display_title', read_only=True)
    subject_code = serializers.CharField(source='revision_topic.subject.code', read_only=True)

    class Meta:
        model = RevisionSchedule
        fields = '__all__'


class RevisionTopicSerializer(serializers.ModelSerializer):
    display_title = serializers.CharField(read_only=True)
    display_unit = serializers.CharField(read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_code = serializers.CharField(source='subject.code', read_only=True)
    subject_color = serializers.CharField(source='subject.color', read_only=True)
    sessions_count = serializers.IntegerField(source='sessions.count', read_only=True)

    class Meta:
        model = RevisionTopic
        fields = '__all__'


class RevisionTopicDetailSerializer(RevisionTopicSerializer):
    sessions = RevisionSessionSerializer(many=True, read_only=True)
    notes = RevisionNoteSerializer(many=True, read_only=True)
    flashcards = FlashcardSerializer(many=True, read_only=True)



class AIRecommendationSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = AIRecommendation
        fields = '__all__'


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = '__all__'


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
