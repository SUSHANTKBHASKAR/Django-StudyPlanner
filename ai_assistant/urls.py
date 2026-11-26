from django.urls import path
from . import views

app_name = 'ai_assistant'

urlpatterns = [
    path('', views.advisor_dashboard_view, name='advisor'),
    path('chat/', views.chat_view, name='chat'),
    path('chat/send-ajax/', views.chat_send_ajax, name='chat_send_ajax'),
    path('recommendation/<int:rec_id>/dismiss/', views.dismiss_recommendation_view, name='dismiss_recommendation'),
]
