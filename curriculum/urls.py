from django.urls import path
from . import views

app_name = 'curriculum'

urlpatterns = [
    path('', views.subject_list_view, name='subject_list'),
    path('add/', views.subject_create_view, name='subject_create'),
    path('<int:subject_id>/', views.subject_detail_view, name='subject_detail'),
    path('<int:subject_id>/edit/', views.subject_edit_view, name='subject_edit'),
    path('<int:subject_id>/delete/', views.subject_delete_view, name='subject_delete'),
    path('<int:subject_id>/chapter/add/', views.chapter_create_view, name='chapter_create'),
    path('chapter/<int:chapter_id>/delete/', views.chapter_delete_view, name='chapter_delete'),
    path('chapter/<int:chapter_id>/topic/add/', views.topic_create_view, name='topic_create'),
    path('topic/<int:topic_id>/delete/', views.topic_delete_view, name='topic_delete'),
    path('topic/<int:topic_id>/toggle/', views.topic_toggle_status_view, name='topic_toggle'),
    path('topic/<int:topic_id>/mastery/', views.topic_update_mastery_view, name='topic_mastery'),
]
