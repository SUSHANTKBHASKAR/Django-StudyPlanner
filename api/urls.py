from django.urls import path
from . import views
from . import revision_views

app_name = 'api'

urlpatterns = [
    # Auth & Profile
    path('auth/me/', views.auth_me, name='auth_me'),
    path('auth/login/', views.auth_login, name='auth_login'),
    path('auth/register/', views.auth_register, name='auth_register'),
    path('auth/google/', views.auth_google, name='auth_google'),
    path('auth/forgot-password/', views.auth_forgot_password, name='auth_forgot_password'),
    path('auth/reset-password/', views.auth_reset_password, name='auth_reset_password'),
    path('auth/logout/', views.auth_logout, name='auth_logout'),

    # Curriculum
    path('curriculum/subjects/', views.curriculum_subjects, name='curriculum_subjects'),
    path('curriculum/subjects/<int:subject_id>/', views.subject_detail, name='subject_detail'),
    path('curriculum/subjects/<int:subject_id>/chapters/', views.chapter_create, name='chapter_create'),
    path('curriculum/chapters/<int:chapter_id>/', views.chapter_detail, name='chapter_detail'),
    path('curriculum/chapters/<int:chapter_id>/topics/', views.topic_create, name='topic_create'),
    path('curriculum/topics/<int:topic_id>/', views.topic_detail, name='topic_detail'),
    path('curriculum/topics/<int:topic_id>/toggle/', views.topic_toggle_status, name='topic_toggle'),
    path('curriculum/upload-syllabus/', views.upload_syllabus, name='upload_syllabus'),
    path('curriculum/confirm-syllabus-import/', views.confirm_syllabus_import, name='confirm_syllabus_import'),
    path('curriculum/subjects/<int:subject_id>/generate-default-syllabus/', views.generate_default_syllabus, name='generate_default_syllabus'),
    path('curriculum/subjects/<int:subject_id>/switch-semester/', views.subject_switch_semester, name='subject_switch_semester'),
    path('curriculum/subjects/<int:subject_id>/semesters/', views.subject_available_semesters, name='subject_available_semesters'),

    # Planner & AI Study Timetable
    path('planner/timetable/', views.planner_timetable, name='planner_timetable'),
    path('planner/generate-ai-preview/', views.planner_generate_ai_preview, name='planner_generate_ai_preview'),
    path('planner/apply-ai-timetable/', views.planner_apply_ai_timetable, name='planner_apply_ai_timetable'),
    path('planner/reschedule-missed/', views.planner_reschedule_missed, name='planner_reschedule_missed'),
    path('planner/sessions/create/', views.planner_session_create, name='planner_session_create'),
    path('planner/sessions/<int:slot_id>/', views.planner_session_update, name='planner_session_update'),
    path('planner/sessions/<int:slot_id>/delete/', views.planner_session_delete, name='planner_session_delete'),
    path('planner/sessions/<int:slot_id>/status/', views.planner_session_status, name='planner_session_status'),
    path('planner/sessions/<int:slot_id>/reschedule/', views.planner_session_reschedule, name='planner_session_reschedule'),
    path('planner/generate-ortools/', views.planner_generate_ortools, name='planner_generate_ortools'),
    path('planner/generate-ai/', views.planner_generate_ai, name='planner_generate_ai'),
    path('planner/adaptive-replan/', views.planner_adaptive_replan, name='planner_adaptive_replan'),
    path('planner/slot/<int:slot_id>/toggle/', views.planner_slot_toggle, name='planner_slot_toggle'),

    # Tasks & Assignment Management (Module 4)
    path('tasks/', views.tasks_list, name='tasks_list'),
    path('tasks/<int:task_id>/', views.task_detail_update_delete, name='task_detail_update_delete'),
    path('tasks/<int:task_id>/status/', views.task_update_status, name='task_update_status'),

    # Tracker & Pomodoro
    path('tracker/log-session/', views.tracker_log_session, name='tracker_log_session'),
    path('tracker/sessions/', views.tracker_sessions, name='tracker_sessions'),

    # Quizzes & Spaced Repetition (SM-2)
    path('quizzes/', views.quizzes_list, name='quizzes_list'),
    path('quizzes/<int:quiz_id>/', views.quiz_detail, name='quiz_detail'),
    path('quizzes/flashcards/', views.flashcards_list, name='flashcards_list'),
    path('quizzes/flashcards/<int:card_id>/review/', views.flashcard_review, name='flashcard_review'),

    # AI Study Assistant & Scikit-learn Archetypes
    path('ai/recommendations/', views.ai_recommendations, name='ai_recommendations'),
    path('ai/recommendations/<int:rec_id>/dismiss/', views.ai_recommendation_dismiss, name='ai_recommendation_dismiss'),
    path('ai/chat/', views.ai_chat, name='ai_chat'),
    path('ai/chat/sessions/', views.ai_chat_sessions, name='ai_chat_sessions'),
    path('ai/chat/session/<str:session_id>/delete/', views.ai_chat_delete_session, name='ai_chat_delete_session'),
    path('ai/chat/session/<str:session_id>/rename/', views.ai_chat_rename_session, name='ai_chat_rename_session'),
    path('ai/chat/history/', views.ai_chat_history, name='ai_chat_history'),
    path('ai/chat/clear/', views.ai_chat_clear, name='ai_chat_clear'),
    path('ai/chat/<int:message_id>/', views.ai_chat_delete_message, name='ai_chat_delete_message'),
    path('ai/chat/<int:message_id>/edit/', views.ai_chat_edit_message, name='ai_chat_edit_message'),
    path('ai/status/', views.ai_status, name='ai_status'),
    path('ai/set-key/', views.ai_set_key, name='ai_set_key'),
    path('ai/ml-analysis/', views.ai_ml_analysis, name='ai_ml_analysis'),

    # Analytics & Pandas / NumPy Engine
    path('analytics/dashboard/', views.analytics_dashboard, name='analytics_dashboard'),
    path('analytics/pandas-report/', views.analytics_pandas_report, name='analytics_pandas_report'),
    path('analytics/notifications/', views.notifications_view, name='notifications_view'),

    # Focus Module — Pomodoro Timer, Session Tracking & Analytics
    path('focus/active/', views.focus_active_session, name='focus_active_session'),
    path('focus/start/', views.focus_start_session, name='focus_start_session'),
    path('focus/<int:session_id>/pause/', views.focus_pause_session, name='focus_pause_session'),
    path('focus/<int:session_id>/resume/', views.focus_resume_session, name='focus_resume_session'),
    path('focus/<int:session_id>/complete/', views.focus_complete_session, name='focus_complete_session'),
    path('focus/<int:session_id>/stop/', views.focus_stop_session, name='focus_stop_session'),
    path('focus/dashboard/', views.focus_dashboard, name='focus_dashboard'),
    path('focus/history/', views.focus_history, name='focus_history'),

    # Revision Module — Spaced Repetition, Calendar, Workspace & AI Assistant
    path('revision/dashboard/', revision_views.revision_dashboard, name='revision_dashboard'),
    path('revision/subjects/', revision_views.revision_subjects_browser, name='revision_subjects_browser'),
    path('revision/topics/', revision_views.revision_topics_list_or_add, name='revision_topics_list_or_add'),
    path('revision/topics/<int:topic_id>/', revision_views.revision_topic_detail, name='revision_topic_detail'),
    path('revision/topics/<int:topic_id>/complete-session/', revision_views.revision_complete_session, name='revision_complete_session'),
    path('revision/topics/<int:topic_id>/reschedule/', revision_views.revision_reschedule_topic, name='revision_reschedule_topic'),
    path('revision/topics/<int:topic_id>/notes/', revision_views.revision_notes_manage, name='revision_notes_manage'),
    path('revision/calendar/', revision_views.revision_calendar, name='revision_calendar'),
    path('revision/analytics/', revision_views.revision_analytics, name='revision_analytics'),
    path('revision/ai/generate-notes/<int:topic_id>/', revision_views.revision_ai_generate_notes, name='revision_ai_generate_notes'),
    path('revision/ai/generate-flashcards/<int:topic_id>/', revision_views.revision_ai_generate_flashcards, name='revision_ai_generate_flashcards'),
    path('revision/ai/generate-quiz/<int:topic_id>/', revision_views.revision_ai_generate_quiz, name='revision_ai_generate_quiz'),
    path('revision/ai/submit-quiz/<int:quiz_id>/', revision_views.revision_ai_submit_quiz, name='revision_ai_submit_quiz'),
    path('revision/ai/explain-topic/<int:topic_id>/', revision_views.revision_ai_explain_topic, name='revision_ai_explain_topic'),
]
