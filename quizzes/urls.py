from django.urls import path
from . import views

app_name = 'quizzes'

urlpatterns = [
    path('', views.revision_dashboard_view, name='dashboard'),
    path('flashcards/', views.flashcard_study_view, name='flashcard_study'),
    path('flashcards/manage/', views.flashcard_manage_view, name='flashcard_manage'),
    path('flashcards/<int:card_id>/review-ajax/', views.flashcard_review_ajax, name='flashcard_review_ajax'),
    path('flashcards/<int:card_id>/delete/', views.flashcard_delete_view, name='flashcard_delete'),
    path('quiz/<int:quiz_id>/take/', views.quiz_take_view, name='quiz_take'),
]
