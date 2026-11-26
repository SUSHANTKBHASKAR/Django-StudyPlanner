from django.contrib import admin
from .models import Subject, Chapter, Topic, CourseVerification


class TopicInline(admin.TabularInline):
    model = Topic
    extra = 1


class ChapterInline(admin.StackedInline):
    model = Chapter
    extra = 1


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'user', 'credit_hours', 'difficulty', 'importance', 'exam_date', 'ai_priority_score')
    list_filter = ('difficulty', 'importance', 'target_grade')
    search_fields = ('code', 'name', 'user__username')
    inlines = [ChapterInline]


@admin.register(Chapter)
class ChapterAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'order')
    list_filter = ('subject',)
    search_fields = ('title', 'subject__name', 'subject__code')
    inlines = [TopicInline]


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ('title', 'chapter', 'estimated_minutes', 'mastery_level', 'is_completed')
    list_filter = ('is_completed', 'chapter__subject')
    search_fields = ('title', 'chapter__title')


@admin.register(CourseVerification)
class CourseVerificationAdmin(admin.ModelAdmin):
    list_display = ('course_name', 'status', 'confidence_score', 'verification_source', 'user', 'created_at')
    list_filter = ('status', 'verification_source', 'created_at')
    search_fields = ('course_name', 'normalized_name', 'reason', 'user__username')
    readonly_fields = ('created_at', 'updated_at')
