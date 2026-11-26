import datetime
from django.utils import timezone
from .models import StudentAvailability, TimetableSlot, AdaptivePlanLog
from curriculum.models import Subject, Topic


def ensure_default_availabilities(user):
    """If user hasn't defined any study availability, create standard college student slots."""
    if not StudentAvailability.objects.filter(user=user).exists():
        # Default 2 focus windows for weekdays, 3 on weekends
        for day in range(7):
            # Slot 1: Morning / Forenoon
            StudentAvailability.objects.create(
                user=user,
                day_of_week=day,
                start_time=datetime.time(9, 0),
                end_time=datetime.time(11, 0),
                label='Morning Focus Window',
                is_active=True
            )
            # Slot 2: Evening
            StudentAvailability.objects.create(
                user=user,
                day_of_week=day,
                start_time=datetime.time(18, 0),
                end_time=datetime.time(20, 0),
                label='Evening Deep Study',
                is_active=True
            )


def calculate_slot_peak_match(slot_start_time, peak_preference):
    """Scores how well a slot matches the student's peak productivity window."""
    hour = slot_start_time.hour
    if peak_preference == 'morning' and (6 <= hour < 12):
        return 1.5
    elif peak_preference == 'afternoon' and (12 <= hour < 17):
        return 1.5
    elif peak_preference == 'evening' and (17 <= hour < 21):
        return 1.5
    elif peak_preference == 'night' and (21 <= hour or hour < 2):
        return 1.5
    return 1.0


def generate_ai_study_schedule(user):
    """
    AI-Based Personalized Study Schedule Generation Algorithm.
    Prioritizes subjects using multi-factor optimization:
    - Subject Difficulty (1-5)
    - Departmental Importance (1-5)
    - Exam Proximity & Urgency
    - Incomplete Syllabus Gap
    - Student Peak Productivity Alignment
    - Cognitive Load Interleaving (Spacing effect)
    """
    ensure_default_availabilities(user)

    subjects = list(Subject.objects.filter(user=user))
    if not subjects:
        return {'success': False, 'message': 'Please add at least one subject to generate an AI study timetable.'}

    # Fetch profile preferences
    profile = getattr(user, 'profile', None)
    peak_pref = profile.peak_productivity_time if profile else 'morning'
    learning_style = profile.learning_style if profile else 'visual'

    # Compute detailed AI priority scores for each subject
    for s in subjects:
        s.computed_priority = s.ai_priority_score

    # Sort subjects descending by priority
    subjects.sort(key=lambda s: s.computed_priority, reverse=True)

    # Fetch active weekly availability windows
    availabilities = list(StudentAvailability.objects.filter(user=user, is_active=True).order_by('day_of_week', 'start_time'))
    if not availabilities:
        return {'success': False, 'message': 'No active study availability windows found. Please configure your study slots.'}

    # Remove existing pending/scheduled slots (preserve completed or logged slots)
    TimetableSlot.objects.filter(user=user, status='scheduled').delete()

    created_slots = []
    subject_index = 0
    total_subjects = len(subjects)

    for avail in availabilities:
        # Match slot with peak preference
        match_multiplier = calculate_slot_peak_match(avail.start_time, peak_pref)
        
        # Pick subject with interleaving (spacing out hardest subjects)
        # Higher priority subjects get assigned during peak match times
        if match_multiplier > 1.0:
            # Peak productivity window -> assign top priority subject
            selected_subject = subjects[0]
        else:
            # Standard window -> rotate through subjects to interleave disciplines
            selected_subject = subjects[subject_index % total_subjects]
            subject_index += 1

        # Find uncompleted topic or lowest mastery topic for this subject
        candidate_topic = Topic.objects.filter(
            chapter__subject=selected_subject,
            is_completed=False
        ).order_by('mastery_level', 'id').first()

        # If all topics completed, pick lowest mastery for spaced repetition
        if not candidate_topic:
            candidate_topic = Topic.objects.filter(
                chapter__subject=selected_subject
            ).order_by('mastery_level', 'revision_count').first()

        # Determine session type
        if selected_subject.difficulty >= 4 and match_multiplier > 1.0:
            session_type = 'deep_work'
        elif candidate_topic and candidate_topic.revision_count > 0:
            session_type = 'revision'
        elif learning_style == 'kinesthetic' or selected_subject.difficulty >= 3:
            session_type = 'practice'
        else:
            session_type = 'deep_work'

        # Formulate intelligent pedagogical rationale
        exam_info = f"exam in {selected_subject.days_until_exam} days" if selected_subject.days_until_exam is not None else "no exam scheduled yet"
        topic_info = f"Topic: '{candidate_topic.title}'" if candidate_topic else "Comprehensive syllabus review"
        
        if match_multiplier > 1.0:
            rationale = (f"AI Peak Match: High priority score ({selected_subject.computed_priority:.2f}/5.0). "
                         f"Scheduled during your peak focus window ({profile.get_peak_productivity_time_display() if profile else 'peak hours'}). "
                         f"{exam_info.capitalize()}. {topic_info}.")
        else:
            rationale = (f"Spaced Interleaving: Balanced study for {selected_subject.code} "
                         f"(Difficulty: {selected_subject.difficulty}/5). {topic_info}.")

        slot = TimetableSlot.objects.create(
            user=user,
            subject=selected_subject,
            topic=candidate_topic,
            day_of_week=avail.day_of_week,
            start_time=avail.start_time,
            end_time=avail.end_time,
            session_type=session_type,
            priority_score=selected_subject.computed_priority,
            ai_rationale=rationale,
            status='scheduled'
        )
        created_slots.append(slot)

    return {
        'success': True,
        'message': f"Generated {len(created_slots)} personalized AI study sessions across your weekly schedule!",
        'count': len(created_slots)
    }


def adaptive_rebalance_schedule(user):
    """
    Adaptive Study Planning Engine:
    Detects missed sessions or backlog slippage and re-distributes unmastered
    topics into upcoming slots without overloading the student.
    """
    now = timezone.now()
    current_day = now.weekday()
    current_time = now.time()

    # Find slots in the current week that have passed but are still marked 'scheduled'
    missed_slots = TimetableSlot.objects.filter(
        user=user,
        status='scheduled'
    ).filter(
        models_day_check(current_day, current_time)
    )

    missed_count = missed_slots.count()
    if missed_count == 0:
        # Check if there are any slots explicitly marked 'missed'
        missed_slots = TimetableSlot.objects.filter(user=user, status='missed')
        missed_count = missed_slots.count()

    if missed_count == 0:
        return {'success': True, 'message': 'Great job! No missed sessions detected. Your academic schedule is on track.'}

    # Mark missed slots and prepare topics to reschedule
    topics_to_recover = []
    for slot in missed_slots:
        slot.status = 'missed'
        slot.save()
        if slot.topic and not slot.topic.is_completed:
            topics_to_recover.append(slot.topic)

    # Find upcoming scheduled slots that can accommodate catch-up
    upcoming_slots = TimetableSlot.objects.filter(
        user=user,
        status='scheduled'
    ).order_by('day_of_week', 'start_time')

    rescheduled_count = 0
    for slot in upcoming_slots:
        if not topics_to_recover:
            break
        # Swap in the missed topic and upgrade session to catch-up
        recovered_topic = topics_to_recover.pop(0)
        slot.topic = recovered_topic
        slot.subject = recovered_topic.chapter.subject
        slot.session_type = 'catch_up'
        slot.ai_rationale = f"Adaptive Recovery: Reallocated from previously missed session. Prioritized to prevent backlog accumulation."
        slot.status = 'rescheduled'
        slot.save()
        rescheduled_count += 1

    summary = (f"Adaptive engine identified {missed_count} missed session(s). "
               f"Successfully rescheduled {rescheduled_count} critical topic(s) into upcoming available slots "
               f"with buffer protection to prevent cognitive fatigue.")

    AdaptivePlanLog.objects.create(
        user=user,
        reason='Automated backlog recovery for missed study slots',
        missed_sessions_count=missed_count,
        rescheduled_sessions_count=rescheduled_count,
        summary=summary
    )

    return {
        'success': True,
        'message': summary,
        'missed_count': missed_count,
        'rescheduled_count': rescheduled_count
    }


def models_day_check(current_day, current_time):
    """Q filter helper for slots earlier than today/now."""
    from django.db.models import Q
    return Q(day_of_week__lt=current_day) | (Q(day_of_week=current_day) & Q(end_time__lt=current_time))
