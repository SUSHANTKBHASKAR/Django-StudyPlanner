from django.urls import path
from . import views

app_name = 'planner'

urlpatterns = [
    path('', views.timetable_view, name='timetable'),
    path('generate/', views.generate_schedule_action, name='generate'),
    path('adaptive-replan/', views.adaptive_replan_action, name='adaptive_replan'),
    path('slot/<int:slot_id>/toggle/', views.slot_toggle_status_view, name='slot_toggle'),
    path('availability/', views.availability_list_view, name='availability_list'),
    path('availability/<int:avail_id>/delete/', views.availability_delete_view, name='availability_delete'),
]
