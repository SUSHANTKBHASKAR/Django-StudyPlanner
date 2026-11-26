import os
import sys
import pathlib
import django
import json

BASE_DIR = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'study_planner.settings')
django.setup()

from rest_framework.test import APIRequestFactory, force_authenticate
from django.contrib.auth.models import User
from curriculum.models import Subject, Chapter, Topic
from quizzes.models import RevisionTopic, RevisionSession, Flashcard, Quiz, Question, QuizResult
import api.revision_views as rev_views

def run_tests():
    print("=== STARTING REVISION MODULE BACKEND TESTS ===")
    factory = APIRequestFactory()
    user = User.objects.filter(username='student').first() or User.objects.first()
    print(f"Testing with user: {user.username} (ID: {user.id})")

    # Helper to authenticate
    def make_req(method, url, data=None):
        if method == 'get':
            req = factory.get(url)
        else:
            req = factory.post(url, data=data, format='json')
        force_authenticate(req, user=user)
        return req

    # 1. Test Revision Dashboard
    res = rev_views.revision_dashboard(make_req('get', '/api/revision/dashboard/'))
    assert res.status_code == 200, f"Dashboard failed: {res.data}"
    print("[PASS] 1. Revision Dashboard:", res.data.keys())

    # 2. Test Subjects Browser
    res = rev_views.revision_subjects_browser(make_req('get', '/api/revision/subjects/'))
    assert res.status_code == 200
    assert len(res.data) > 0
    print(f"[PASS] 2. Subjects Browser: Found {len(res.data)} subjects")

    # 3. Test Add Topic
    topic = Topic.objects.filter(subject__user=user).first()
    if not topic:
        topic = Topic.objects.first()
    
    res = rev_views.revision_topics_list_or_add(make_req('post', '/api/revision/topics/', {'topic_id': topic.id}))
    assert res.status_code in [200, 201], f"Add topic failed: {res.data}"
    added_topic_id = res.data[0]['id']
    print(f"[PASS] 3. Add Revision Topic: Topic #{added_topic_id} added successfully.")

    # 4. Test Topic Detail
    res = rev_views.revision_topic_detail(make_req('get', f'/api/revision/topics/{added_topic_id}/'), topic_id=added_topic_id)
    assert res.status_code == 200
    print(f"[PASS] 4. Topic Detail: Title '{res.data['display_title']}', Status '{res.data['status']}'")

    # 5. Test Complete Revision Session (Spaced Repetition)
    res = rev_views.revision_complete_session(
        make_req('post', f'/api/revision/topics/{added_topic_id}/complete-session/', {
            'duration_minutes': 20,
            'confidence_rating': 'high',
            'notes': 'Reviewed collections streams and lambdas thoroughly.',
            'key_points': 'Intermediate operations are lazy; terminal operations trigger execution.'
        }),
        topic_id=added_topic_id
    )
    assert res.status_code == 201, f"Session failed: {res.data}"
    print(f"[PASS] 5. Complete Session: Next revision date = {res.data['next_revision_date']} (Interval: {res.data['interval_days']} days)")

    # 6. Test Reschedule (Safeguard: past date rejection & valid future date)
    res_bad = rev_views.revision_reschedule_topic(
        make_req('post', f'/api/revision/topics/{added_topic_id}/reschedule/', {'new_date': '2020-01-01'}),
        topic_id=added_topic_id
    )
    assert res_bad.status_code == 400, "Should have rejected past date!"
    print("[PASS] 6a. Past Date Safeguard: Correctly rejected past date.")

    res_good = rev_views.revision_reschedule_topic(
        make_req('post', f'/api/revision/topics/{added_topic_id}/reschedule/', {'new_date': '2026-11-20', 'reason': 'Busy with midterms'}),
        topic_id=added_topic_id
    )
    assert res_good.status_code == 200
    print(f"[PASS] 6b. Valid Reschedule: Rescheduled to {res_good.data['topic']['next_revision_date']}.")

    # 7. Test Calendar Endpoint
    res = rev_views.revision_calendar(make_req('get', '/api/revision/calendar/?year=2026&month=11'))
    assert res.status_code == 200
    print(f"[PASS] 7. Calendar View: {len(res.data['calendar_days'])} active calendar dates with events.")

    # 8. Test AI Notes Generation
    res = rev_views.revision_ai_generate_notes(
        make_req('post', f'/api/revision/ai/generate-notes/{added_topic_id}/'),
        topic_id=added_topic_id
    )
    assert res.status_code == 201
    print(f"[PASS] 8. AI Revision Notes: Generated '{res.data['note']['title']}' with overview & key concepts.")

    # 9. Test AI Flashcard Generation
    res = rev_views.revision_ai_generate_flashcards(
        make_req('post', f'/api/revision/ai/generate-flashcards/{added_topic_id}/', {'count': 3, 'difficulty': 'medium'}),
        topic_id=added_topic_id
    )
    assert res.status_code == 201
    assert res.data['count'] > 0
    print(f"[PASS] 9. AI Flashcards: Generated {res.data['count']} flashcards.")

    # 10. Test AI Quiz Generation & Backend Evaluation
    res = rev_views.revision_ai_generate_quiz(
        make_req('post', f'/api/revision/ai/generate-quiz/{added_topic_id}/', {'count': 3, 'difficulty': 'medium'}),
        topic_id=added_topic_id
    )
    assert res.status_code == 201
    quiz_id = res.data['quiz_id']
    questions = res.data['questions']
    assert 'correct_option' not in questions[0], "Correct option must NOT be in client payload!"
    print(f"[PASS] 10a. AI Quiz Generated: Quiz #{quiz_id} with {len(questions)} sanitized questions.")

    # Submit Quiz
    answers = {str(q['id']): 'A' for q in questions}
    res_sub = rev_views.revision_ai_submit_quiz(
        make_req('post', f'/api/revision/ai/submit-quiz/{quiz_id}/', {'answers': answers}),
        quiz_id=quiz_id
    )
    assert res_sub.status_code == 200
    print(f"[PASS] 10b. Quiz Submitted & Graded: Score {res_sub.data['score']}/{res_sub.data['total_questions']} ({res_sub.data['percentage']}%)")

    # 11. Test AI Explain Topic
    res = rev_views.revision_ai_explain_topic(
        make_req('post', f'/api/revision/ai/explain-topic/{added_topic_id}/', {'question': 'Explain the difference between findFirst and findAny in streams.'}),
        topic_id=added_topic_id
    )
    assert res.status_code == 200
    print(f"[PASS] 11. AI Explain Topic: Received explanation ({len(res.data['answer'])} chars).")

    # 12. Test Revision Analytics
    res = rev_views.revision_analytics(make_req('get', '/api/revision/analytics/'))
    assert res.status_code == 200
    print(f"[PASS] 12. Revision Analytics: Total sessions: {res.data['total_sessions']}, Total hours: {res.data['total_hours']}")

    print("\nALL 12 BACKEND TESTS PASSED WITH 100% SUCCESS!")

if __name__ == '__main__':
    run_tests()
