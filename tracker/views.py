import json
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.utils import timezone
from .models import StudySession, DistractionLog, StudyStreak
from .forms import ManualStudySessionForm
from curriculum.models import Subject, Topic
from planner.models import TimetableSlot


@login_required
def pomodoro_view(request):
    subjects = Subject.objects.filter(user=request.user)
    streak, _ = StudyStreak.objects.get_or_create(user=request.user)
    
    # Pre-select slot if passed via query params
    slot_id = request.GET.get('slot_id')
    selected_slot = None
    if slot_id:
        selected_slot = TimetableSlot.objects.filter(id=slot_id, user=request.user).first()

    context = {
        'subjects': subjects,
        'streak': streak,
        'selected_slot': selected_slot,
    }
    return render(request, 'tracker/pomodoro.html', context)


@login_required
def log_session_ajax(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            subject_id = data.get('subject_id')
            topic_id = data.get('topic_id')
            slot_id = data.get('slot_id')
            duration_minutes = int(data.get('duration_minutes', 25))
            planned_minutes = int(data.get('planned_minutes', 25))
            productivity_rating = int(data.get('productivity_rating', 4))
            distractions = data.get('distractions', [])
            notes = data.get('notes', '')
            session_mode = data.get('session_mode', 'pomodoro')

            subject = get_object_or_404(Subject, id=subject_id, user=request.user)
            topic = Topic.objects.filter(id=topic_id, chapter__subject=subject).first() if topic_id else None
            slot = TimetableSlot.objects.filter(id=slot_id, user=request.user).first() if slot_id else None

            session = StudySession.objects.create(
                user=request.user,
                subject=subject,
                topic=topic,
                timetable_slot=slot,
                start_time=timezone.now() - timezone.timedelta(minutes=duration_minutes),
                end_time=timezone.now(),
                duration_minutes=duration_minutes,
                planned_minutes=planned_minutes,
                productivity_rating=productivity_rating,
                distraction_count=len(distractions),
                session_mode=session_mode,
                notes=notes
            )

            # Record distraction events
            for dist in distractions:
                DistractionLog.objects.create(
                    study_session=session,
                    category=dist.get('category', 'social_media'),
                    note=dist.get('note', '')
                )

            # Update streak
            streak, _ = StudyStreak.objects.get_or_create(user=request.user)
            streak.record_study_activity(duration_minutes)

            # If slot attached, mark completed
            if slot:
                slot.status = 'completed'
                slot.save()

            # If topic attached, update study timestamp
            if topic:
                topic.last_studied_at = timezone.now()
                topic.revision_count += 1
                if productivity_rating >= 4 and not topic.is_completed:
                    topic.mastery_level = min(100, topic.mastery_level + 20)
                topic.save()

            return JsonResponse({
                'success': True,
                'session_id': session.id,
                'current_streak': streak.current_streak,
                'total_hours': streak.total_hours,
                'message': f"Study session of {duration_minutes} minutes logged successfully! Streak updated to {streak.current_streak} days."
            })
        except Exception as e:
            return JsonResponse({'success': False, 'error': str(e)}, status=400)
    return JsonResponse({'error': 'POST required'}, status=405)


@login_required
def session_list_view(request):
    sessions = StudySession.objects.filter(user=request.user).select_related('subject', 'topic').prefetch_related('distractions')
    total_minutes = sum(s.duration_minutes for s in sessions)
    total_distractions = sum(s.distraction_count for s in sessions)
    avg_rating = round(sum(s.productivity_rating for s in sessions) / len(sessions), 1) if sessions.exists() else 0.0

    streak, _ = StudyStreak.objects.get_or_create(user=request.user)

    context = {
        'sessions': sessions,
        'total_hours': round(total_minutes / 60.0, 1),
        'total_distractions': total_distractions,
        'avg_rating': avg_rating,
        'streak': streak,
    }
    return render(request, 'tracker/session_list.html', context)


@login_required
def manual_log_view(request):
    if request.method == 'POST':
        form = ManualStudySessionForm(request.POST, user=request.user)
        if form.is_valid():
            session = form.save(commit=False)
            session.user = request.user
            session.session_mode = 'manual_log'
            session.save()

            streak, _ = StudyStreak.objects.get_or_create(user=request.user)
            streak.record_study_activity(session.duration_minutes)

            messages.success(request, f"Manual study log saved ({session.duration_minutes} mins).")
            return redirect('tracker:session_list')
    else:
        form = ManualStudySessionForm(user=request.user)

    return render(request, 'tracker/manual_log.html', {'form': form})
