from django.contrib import admin
from .models import AIRecommendation, ChatMessage


@admin.register(AIRecommendation)
class AIRecommendationAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'category', 'priority', 'is_dismissed', 'created_at')
    list_filter = ('category', 'priority', 'is_dismissed')
    search_fields = ('title', 'content', 'user__username')


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('user', 'sender', 'message', 'created_at')
    list_filter = ('sender', 'created_at')
    search_fields = ('user__username', 'message')
