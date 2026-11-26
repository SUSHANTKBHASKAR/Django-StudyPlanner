from django.contrib import admin
from .models import (
    Flashcard, Quiz, Question, QuizAttempt,
    RevisionTopic, RevisionSession, RevisionSchedule, RevisionNote
)


class QuestionInline(admin.StackedInline):
    model = Question
    extra = 1


@admin.register(RevisionTopic)
class RevisionTopicAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'subject', 'display_title', 'status', 'confidence_level', 'revision_count', 'next_revision_date')
    list_filter = ('status', 'confidence_level', 'subject')
    search_fields = ('topic__title', 'custom_title', 'user__username', 'subject__code')


@admin.register(RevisionSession)
class RevisionSessionAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'revision_topic', 'revision_number', 'duration_minutes', 'confidence_rating', 'session_date')
    list_filter = ('confidence_rating', 'session_date')
    search_fields = ('revision_topic__topic__title', 'user__username')


@admin.register(RevisionSchedule)
class RevisionScheduleAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'revision_topic', 'scheduled_date', 'interval_days', 'is_completed')
    list_filter = ('is_completed', 'scheduled_date')


@admin.register(RevisionNote)
class RevisionNoteAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'revision_topic', 'title', 'is_ai_generated', 'updated_at')
    list_filter = ('is_ai_generated', 'updated_at')
    search_fields = ('title', 'content', 'overview')


@admin.register(Flashcard)
class FlashcardAdmin(admin.ModelAdmin):
    list_display = ('user', 'subject', 'front_prompt', 'difficulty', 'is_known', 'interval_days', 'repetitions', 'next_review_date')
    list_filter = ('subject', 'difficulty', 'is_known', 'next_review_date')
    search_fields = ('front_prompt', 'back_answer', 'user__username')


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'difficulty', 'time_limit_minutes', 'question_count')
    list_filter = ('subject', 'difficulty')
    search_fields = ('title', 'subject__name', 'subject__code')
    inlines = [QuestionInline]


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ('user', 'quiz', 'score', 'total_questions', 'percentage', 'completed_at')
    list_filter = ('quiz', 'completed_at')
