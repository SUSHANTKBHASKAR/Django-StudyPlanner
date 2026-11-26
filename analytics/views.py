import json
import datetime
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.utils import timezone
from django.db.models import Sum, Count, Avg
from .models import Notification, AcademicGoal
from curriculum.models import Subject, Topic
from tasks.models import Task
from planner.models import TimetableSlot
from tracker.models import StudySession, StudyStreak, DistractionLog
from ai_assistant.models import AIRecommendation
from ai_assistant.advisor import generate_personalized_recommendations


@login_required
def dashboard_view(request):
    user = request.user
    today = timezone.localdate()
    current_day_idx = today.weekday()

    # Make sure AI recommendations are updated
    generate_personalized_recommendations(user)

    # 1. Streak & Core Stats
    streak, _ = StudyStreak.objects.get_or_create(user=user)

    # 2. Today's Scheduled Slots
    today_slots = TimetableSlot.objects.filter(
        user=user,
        day_of_week=current_day_idx
    ).select_related('subject', 'topic').order_by('start_time')

    # 3. Tasks & Deadlines (next 7 days)
    pending_tasks = Task.objects.filter(user=user, status__in=['todo', 'in_progress'])
    urgent_tasks = pending_tasks.filter(is_urgent=True)[:4]
    overdue_tasks_count = sum(1 for t in pending_tasks if t.is_overdue)

    # 4. Weekly Study Hours (Last 7 days)
    seven_days_ago = timezone.now() - datetime.timedelta(days=7)
    recent_sessions = StudySession.objects.filter(user=user, start_time__gte=seven_days_ago)
    weekly_minutes = sum(s.duration_minutes for s in recent_sessions)
    weekly_hours = round(weekly_minutes / 60.0, 1)

    # 5. Overall Syllabus Completion
    total_topics = Topic.objects.filter(chapter__subject__user=user).count()
    completed_topics = Topic.objects.filter(chapter__subject__user=user, is_completed=True).count()
    overall_progress = round((completed_topics / total_topics * 100)) if total_topics > 0 else 0

    # 6. Procrastination & Distraction Index
    total_distractions = DistractionLog.objects.filter(study_session__user=user).count()
    postponed_count = TimetableSlot.objects.filter(user=user, status__in=['missed', 'rescheduled']).count()
    # Procrastination risk rating: 0-100 scale
    procrastination_score = min(100, int((overdue_tasks_count * 15) + (postponed_count * 8) + (total_distractions * 2)))

    # 7. AI Priority Subjects
    subjects = Subject.objects.filter(user=user)
    top_priority_subjects = sorted(subjects, key=lambda s: s.ai_priority_score, reverse=True)[:3]

    # 8. Top AI Recommendation
    top_recommendation = AIRecommendation.objects.filter(user=user, is_dismissed=False).first()

    context = {
        'streak': streak,
        'today_slots': today_slots,
        'pending_tasks': pending_tasks[:5],
        'urgent_tasks': urgent_tasks,
        'overdue_tasks_count': overdue_tasks_count,
        'weekly_hours': weekly_hours,
        'overall_progress': overall_progress,
        'procrastination_score': procrastination_score,
        'top_priority_subjects': top_priority_subjects,
        'top_recommendation': top_recommendation,
        'today_date': today,
    }
    return render(request, 'analytics/dashboard.html', context)


@login_required
def detailed_analytics_view(request):
    user = request.user
    today = timezone.localdate()

    # 1. Past 7 Days Study Time (Daily Breakdown)
    day_labels = []
    actual_hours = []
    planned_hours = []

    for i in range(6, -1, -1):
        target_date = today - datetime.timedelta(days=i)
        day_labels.append(target_date.strftime('%a (%b %d)'))

        # Actual minutes on this date
        day_sessions = StudySession.objects.filter(
            user=user,
            start_time__date=target_date
        )
        actual_min = sum(s.duration_minutes for s in day_sessions)
        actual_hours.append(round(actual_min / 60.0, 1))

        # Planned hours from student daily target
        planned_val = float(user.profile.daily_study_goal_hours) if hasattr(user, 'profile') else 4.0
        planned_hours.append(planned_val)

    # 2. Subject-wise Time Distribution
    subjects = Subject.objects.filter(user=user)
    subject_labels = []
    subject_minutes = []
    subject_colors = []

    for subj in subjects:
        subj_sessions = StudySession.objects.filter(user=user, subject=subj)
        mins = sum(s.duration_minutes for s in subj_sessions)
        if mins > 0 or subjects.count() <= 6:
            subject_labels.append(subj.code)
            subject_minutes.append(round(mins / 60.0, 1))
            subject_colors.append(subj.color)

    # 3. Monthly Aggregate
    thirty_days_ago = timezone.now() - datetime.timedelta(days=30)
    month_sessions = StudySession.objects.filter(user=user, start_time__gte=thirty_days_ago)
    monthly_total_hours = round(sum(s.duration_minutes for s in month_sessions) / 60.0, 1)

    # 4. Distraction Categories Breakdown
    distraction_counts = {}
    for dist in DistractionLog.objects.filter(study_session__user=user):
        cat_name = dist.get_category_display()
        distraction_counts[cat_name] = distraction_counts.get(cat_name, 0) + 1

    distraction_labels = list(distraction_counts.keys())
    distraction_data = list(distraction_counts.values())

    # 5. Syllabus Progress bars
    syllabus_data = []
    for s in subjects:
        syllabus_data.append({
            'code': s.code,
            'name': s.name,
            'progress': s.progress_percentage,
            'color': s.color,
            'exam_days': s.days_until_exam,
            'priority': s.ai_priority_score
        })

    streak, _ = StudyStreak.objects.get_or_create(user=user)

    context = {
        'day_labels_json': json.dumps(day_labels),
        'actual_hours_json': json.dumps(actual_hours),
        'planned_hours_json': json.dumps(planned_hours),
        'subject_labels_json': json.dumps(subject_labels),
        'subject_minutes_json': json.dumps(subject_minutes),
        'subject_colors_json': json.dumps(subject_colors),
        'distraction_labels_json': json.dumps(distraction_labels),
        'distraction_data_json': json.dumps(distraction_data),
        'monthly_total_hours': monthly_total_hours,
        'syllabus_data': syllabus_data,
        'streak': streak,
    }
    return render(request, 'analytics/detailed_analytics.html', context)


@login_required
def notification_list_view(request):
    notifications = Notification.objects.filter(user=request.user)

    if request.method == 'POST' and 'mark_all_read' in request.POST:
        notifications.filter(is_read=False).update(is_read=True)
        messages.success(request, "All notifications marked as read.")
        return redirect('analytics:notifications')

    return render(request, 'analytics/notifications.html', {'notifications': notifications})


@login_required
def notification_mark_read_ajax(request, notif_id):
    if request.method == 'POST':
        notif = get_object_or_404(Notification, id=notif_id, user=request.user)
        notif.is_read = True
        notif.save()
        return JsonResponse({'success': True})
    return JsonResponse({'error': 'POST required'}, status=405)
