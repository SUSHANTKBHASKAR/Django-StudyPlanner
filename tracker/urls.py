from django.urls import path
from . import views

app_name = 'tracker'

urlpatterns = [
    path('', views.session_list_view, name='session_list'),
    path('pomodoro/', views.pomodoro_view, name='pomodoro'),
    path('log-ajax/', views.log_session_ajax, name='log_session_ajax'),
    path('log-manual/', views.manual_log_view, name='manual_log'),
]
