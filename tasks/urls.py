from django.urls import path
from . import views

app_name = 'tasks'

urlpatterns = [
    path('', views.task_list_view, name='task_list'),
    path('eisenhower/', views.eisenhower_matrix_view, name='eisenhower'),
    path('add/', views.task_create_view, name='task_create'),
    path('<int:task_id>/edit/', views.task_edit_view, name='task_edit'),
    path('<int:task_id>/delete/', views.task_delete_view, name='task_delete'),
    path('<int:task_id>/status/', views.task_update_status_view, name='task_update_status'),
    path('subtask/<int:subtask_id>/toggle/', views.subtask_toggle_view, name='subtask_toggle'),
]
