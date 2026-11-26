from django.urls import path
from . import views

app_name = 'analytics'

urlpatterns = [
    path('', views.dashboard_view, name='dashboard'),
    path('insights/', views.detailed_analytics_view, name='detailed_analytics'),
    path('notifications/', views.notification_list_view, name='notifications'),
    path('notifications/<int:notif_id>/read-ajax/', views.notification_mark_read_ajax, name='notification_read_ajax'),
]
