from django.contrib import admin
from .models import Task, SubTask


class SubTaskInline(admin.TabularInline):
    model = SubTask
    extra = 1


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'subject', 'task_type', 'priority', 'due_date', 'status', 'is_urgent', 'is_important')
    list_filter = ('task_type', 'priority', 'status', 'is_urgent', 'is_important')
    search_fields = ('title', 'user__username', 'subject__code')
    inlines = [SubTaskInline]
