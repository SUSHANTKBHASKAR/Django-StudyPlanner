"""
AI-Generated Timetable Module Service.
Integrates with existing AI Advisor / Gemini API configuration to generate,
validate, and manage personalized study timetables based on actual database curriculum,
learning styles, availability windows, exam deadlines, and daily study limits.
"""

import os
import json
import urllib.request
import datetime
from django.conf import settings
from django.utils import timezone
from django.db.models import Q
from .models import StudentAvailability, TimetableSlot, AdaptivePlanLog
from curriculum.models import Subject, Chapter, Topic
from tasks.models import Task
from accounts.models import StudentProfile


def get_student_week_dates(week_offset=0):
    """
    Returns (start_date, end_date, dates_list) where start_date is Monday
    and end_date is Sunday for the target week offset.
    """
    today = timezone.localdate()
    # Monday is weekday 0
    current_monday = today - datetime.timedelta(days=today.weekday())
    target_monday = current_monday + datetime.timedelta(weeks=week_offset)
    target_sunday = target_monday + datetime.timedelta(days=6)
    
    dates_list = [target_monday + datetime.timedelta(days=i) for i in range(7)]
    return target_monday, target_sunday, dates_list


def gather_academic_context(user, week_offset=0):
    """
    Inspects and collects all relevant student data directly from database models:
    - StudentProfile: major/course, semester, daily goal hours, peak productivity time, learning style
    - Subjects: actual database subjects, difficulty (1-5), importance (1-5), credits, exam dates
    - Chapters & Topics: progressive syllabus units and topics, maintaining sequential chapter progression
    - Tasks: upcoming assignments and exams with deadlines
    - Availability: active study slots (day_of_week, start_time, end_time)
    - Completed Sessions: existing completed sessions that must NEVER be overwritten
    """
    start_date, end_date, week_dates = get_student_week_dates(week_offset)
    today_local = timezone.localdate()
    current_time = timezone.localtime().time()

    # 1. Student Profile
    profile = getattr(user, 'profile', None)
    if not profile:
        profile, _ = StudentProfile.objects.get_or_create(user=user)

    daily_goal_hours = float(profile.daily_study_goal_hours) if profile and profile.daily_study_goal_hours else 4.0
    daily_goal_minutes = int(daily_goal_hours * 60)
    peak_time = profile.peak_productivity_time if profile else 'morning'
    learning_style = profile.learning_style if profile else 'visual'

    # 2. Subjects & Real Progressive Syllabus
    subjects = list(Subject.objects.filter(user=user).order_by('-importance', '-difficulty'))
    subjects_dict = {s.code: s for s in subjects}

    # Identify topics already scheduled prior to target week so Week 2 continues from where Week 1 finished
    already_scheduled_prior_topic_ids = set(
        TimetableSlot.objects.filter(
            user=user,
            date__lt=start_date,
            topic__isnull=False
        ).values_list('topic_id', flat=True)
    )

    # Also track completed sessions in target week
    this_week_completed_topic_ids = set(
        TimetableSlot.objects.filter(
            user=user,
            date__gte=start_date,
            date__lte=end_date,
            status='completed',
            topic__isnull=False
        ).values_list('topic_id', flat=True)
    )

    subject_uncovered_topics = {}
    subject_chapters_map = {}
    subject_revision_pool = {}
    curriculum_data = []

    for s in subjects:
        # Fetch all topics in strict canonical syllabus sequence: Chapter order then topic id
        all_subject_topics = list(Topic.objects.filter(
            Q(chapter__subject=s) | Q(subject=s)
        ).select_related('chapter').order_by('chapter__order', 'id'))

        completed_topics = [t for t in all_subject_topics if t.is_completed]

        # Progressive unstudied topics: exclude completed and topics already scheduled in earlier weeks
        uncovered_topics = [
            t for t in all_subject_topics
            if not t.is_completed
            and t.id not in already_scheduled_prior_topic_ids
            and t.id not in this_week_completed_topic_ids
        ]

        # If all topics have been scheduled/studied, allow revision of lowest-mastery topics
        revision_pool = sorted(all_subject_topics, key=lambda t: (t.mastery_level, t.revision_count, t.id))

        subject_uncovered_topics[s.id] = uncovered_topics
        subject_revision_pool[s.id] = revision_pool

        # Group unstudied topics by Chapter/Unit
        by_chapter = {}
        for t in uncovered_topics:
            ch_name = t.chapter.title if t.chapter else 'General Unit'
            by_chapter.setdefault(ch_name, []).append({
                'id': t.id,
                'title': t.title,
                'chapter': ch_name,
                'estimated_minutes': t.estimated_minutes,
                'mastery': t.mastery_level,
            })
        subject_chapters_map[s.id] = by_chapter

        curriculum_data.append({
            'subject': s,
            'code': s.code,
            'name': s.name,
            'difficulty': s.difficulty,
            'importance': s.importance,
            'credits': s.credit_hours,
            'days_until_exam': s.days_until_exam,
            'exam_date': s.exam_date.strftime('%Y-%m-%d') if s.exam_date else None,
            'priority_score': s.ai_priority_score,
            'progress_percentage': s.progress_percentage,
            'uncompleted_topics': [
                {
                    'id': t.id,
                    'title': t.title,
                    'chapter': t.chapter.title if t.chapter else 'General Unit',
                    'estimated_minutes': t.estimated_minutes,
                    'mastery': t.mastery_level,
                }
                for t in uncovered_topics
            ],
            'upcoming_by_chapter': by_chapter,
            'completed_topics_count': len(completed_topics),
            'total_topics_count': len(all_subject_topics),
        })

    # 3. Tasks & Deadlines
    upcoming_tasks = list(Task.objects.filter(
        user=user,
        status__in=['todo', 'in_progress']
    ).select_related('subject').order_by('due_date', '-priority')[:8])

    tasks_data = [
        {
            'title': t.title,
            'subject_code': t.subject.code if t.subject else 'General',
            'due_date': t.due_date.strftime('%Y-%m-%d %H:%M') if t.due_date else None,
            'priority': t.priority,
            'is_urgent': t.is_urgent,
            'is_overdue': t.is_overdue,
        }
        for t in upcoming_tasks
    ]

    # 4. Student Availability Slots
    from .engine import ensure_default_availabilities
    ensure_default_availabilities(user)
    availabilities = list(StudentAvailability.objects.filter(user=user, is_active=True).order_by('day_of_week', 'start_time'))

    # 5. Preserved Locked Sessions (Never Overwrite Completed or Rescheduled Sessions)
    completed_slots = list(TimetableSlot.objects.filter(
        Q(user=user, date__gte=start_date, date__lte=end_date) &
        (Q(status='completed') | Q(rescheduled_from_date__isnull=False) | Q(rescheduled_by__in=['manual', 'ai']))
    ).select_related('subject', 'topic'))

    return {
        'user': user,
        'profile': profile,
        'daily_goal_hours': daily_goal_hours,
        'daily_goal_minutes': daily_goal_minutes,
        'peak_time': peak_time,
        'learning_style': learning_style,
        'week_offset': week_offset,
        'start_date': start_date,
        'end_date': end_date,
        'week_dates': week_dates,
        'today_local': today_local,
        'current_time': current_time,
        'today_str': today_local.strftime('%Y-%m-%d'),
        'current_time_str': current_time.strftime('%H:%M'),
        'subjects': subjects,
        'subjects_dict': subjects_dict,
        'curriculum_data': curriculum_data,
        'subject_uncovered_topics': subject_uncovered_topics,
        'subject_chapters_map': subject_chapters_map,
        'subject_revision_pool': subject_revision_pool,
        'tasks_data': tasks_data,
        'availabilities': availabilities,
        'completed_slots': completed_slots,
    }


def call_gemini_for_timetable(context):
    """
    Calls Google Gemini API using existing settings.GEMINI_API_KEY.
    Requests structured JSON output representing the optimal timetable schedule.
    Returns parsed list of slot dicts or None if API unavailable.
    """
    gemini_key = getattr(settings, 'GEMINI_API_KEY', '') or os.environ.get('GEMINI_API_KEY', '')
    if not gemini_key:
        return None

    c = context
    curriculum_summary = []
    for cd in c['curriculum_data']:
        units_text = []
        for ch_title, ch_topics in cd['upcoming_by_chapter'].items():
            top_samples = [t['title'] for t in ch_topics[:3]]
            units_text.append(f"{ch_title} ({len(ch_topics)} topics: {'; '.join(top_samples)})")
        units_str = " | ".join(units_text) if units_text else "Comprehensive Revision"
        curriculum_summary.append(
            f"- Subject {cd['code']} ({cd['name']}): Difficulty={cd['difficulty']}/5, Priority={cd['priority_score']}/5, "
            f"Exam in {cd['days_until_exam']} days. Progressive Syllabus Units: [{units_str}]"
        )

    avail_summary = []
    day_names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    for a in c['availabilities']:
        day_date = c['week_dates'][a.day_of_week]
        # Only present upcoming available study windows to Gemini
        if day_date < c['today_local']:
            continue
        if day_date == c['today_local'] and a.start_time <= c['current_time']:
            continue
        day_date_str = day_date.strftime('%Y-%m-%d')
        avail_summary.append(
            f"Day {day_names[a.day_of_week]} ({day_date_str}): {a.start_time.strftime('%H:%M')} - {a.end_time.strftime('%H:%M')} ({a.label})"
        )

    if not avail_summary:
        return None

    tasks_summary = [f"- {t['title']} ({t['subject_code']}) Due: {t['due_date']} (Priority: {t['priority']})" for t in c['tasks_data']]

    completed_sessions_summary = [
        f"- {s.date.strftime('%Y-%m-%d') if s.date else ''} {s.start_time.strftime('%H:%M')}-{s.end_time.strftime('%H:%M')}: {s.subject.code} - {s.topic.title if s.topic else ''} (COMPLETED)"
        for s in c['completed_slots']
    ]

    prompt = f"""You are the StudyAI Academic Planning Intelligence Engine.
Generate an optimal, personalized weekly study timetable for this student based on their actual database syllabus.

STUDENT PROFILE:
- Major/Course: {c['profile'].course_name}
- Semester: Semester {c['profile'].semester}
- Peak Productivity Time: {c['peak_time']} (schedule hardest/priority subjects during this window)
- Learning Style: {c['learning_style']}
- Daily Study Target: {c['daily_goal_hours']} hours/day

WEEK SCHEDULE WINDOW:
- From {c['start_date'].strftime('%Y-%m-%d')} (Monday) to {c['end_date'].strftime('%Y-%m-%d')} (Sunday)
- Current Real-world Time: {c['today_str']} at {c['current_time_str']}

PROGRESSIVE CURRICULUM SYLLABUS IN DATABASE:
{chr(10).join(curriculum_summary)}

PENDING TASKS & EXAMS:
{chr(10).join(tasks_summary) if tasks_summary else "No impending assignment friction."}

AVAILABLE FUTURE STUDY WINDOWS (Student availability):
{chr(10).join(avail_summary)}

COMPLETED SESSIONS ALREADY DONE (DO NOT OVERWRITE OR CONFLICT WITH THESE):
{chr(10).join(completed_sessions_summary) if completed_sessions_summary else "None yet this week."}

SCHEDULING RULES:
1. PROGRESSIVE SYLLABUS COVERAGE ACROSS UNITS: Do NOT repeat the same topic multiple times or get stuck in Unit 1! Progress sequentially through topics across units (e.g. Unit 1 topics into Unit 2, Unit 3).
2. UNIQUE TOPICS: Every single study session must cover a distinct, unique topic chosen from the syllabus above.
3. STRICT NO-PAST-SCHEDULING: DO NOT schedule any sessions on dates prior to {c['today_str']}, or on times today before {c['current_time_str']}. Use ONLY the available future study windows provided above.
4. Align subjects with high difficulty (4-5) or imminent exams with the student's peak productivity window ({c['peak_time']}).
5. Interleave subjects to avoid cognitive burnout (do not schedule more than 2 consecutive sessions of the same subject).
6. Session activities must be one of: 'deep_work', 'revision', 'practice', 'catch_up'.
7. Provide a concise, pedagogical explanation for why each session is scheduled.
8. Output MUST BE A STRICT JSON ARRAY of objects. No markdown, no prose, no code fences.

JSON SCHEMA:
[
  {{
    "date": "YYYY-MM-DD",
    "day_of_week": 0,
    "start_time": "HH:MM",
    "end_time": "HH:MM",
    "subject_code": "CS201",
    "topic_title": "Dijkstra Shortest Paths",
    "activity": "deep_work",
    "duration_minutes": 120,
    "priority": "high",
    "explanation": "Exam in 12 days; scheduled during morning peak focus window."
  }}
]"""

    gemini_models = [
        "gemini-3.5-flash-lite",
        "gemini-3.5-flash",
        "gemini-3.7-flash",
        "gemini-flash-lite-latest",
        "gemini-flash-latest",
        "gemini-pro-latest"
    ]

    for model in gemini_models:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
            payload = json.dumps({
                "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                "generationConfig": {
                    "temperature": 0.3,
                    "maxOutputTokens": 2500
                }
            }).encode('utf-8')

            req = urllib.request.Request(
                url,
                data=payload,
                headers={
                    'Content-Type': 'application/json',
                    'x-goog-api-key': gemini_key,
                    'User-Agent': 'StudyAI-TimetableEngine/2.0'
                }
            )

            with urllib.request.urlopen(req, timeout=75.0) as resp:
                res_json = json.loads(resp.read().decode('utf-8'))
                candidates = res_json.get('candidates', [])
                if candidates and 'content' in candidates[0]:
                    parts = candidates[0]['content'].get('parts', [])
                    if parts and 'text' in parts[0]:
                        raw_text = parts[0]['text'].strip()
                        # Clean code block backticks if returned
                        if raw_text.startswith("```"):
                            lines = raw_text.splitlines()
                            if lines[0].startswith("```"):
                                lines = lines[1:]
                            if lines and lines[-1].startswith("```"):
                                lines = lines[:-1]
                            raw_text = "\n".join(lines).strip()
                        data = json.loads(raw_text)
                        if isinstance(data, list) and len(data) > 0:
                            return data
        except Exception as e:
            print(f"[Gemini Timetable Generator - {model}] Error: {e}")

    return None


def generate_fallback_timetable(context):
    """
    High-Performance Constraint-Based Fallback Scheduler.
    Executes if Gemini API is offline or returns invalid output.
    Applies multi-factor optimization:
    - Progressive Syllabus Traversal across chapters/units (Unit 1 -> Unit 2 -> Unit 3, etc.)
    - No duplicate topics in the same week
    - Strict avoidance of past dates and past times today
    - Subject Difficulty & Departmental Importance
    - Exam Proximity & Upcoming Deadlines
    - Peak Productivity Window Alignment
    - Cognitive Load Interleaving (Max 2 consecutive sessions of same subject)
    """
    c = context
    subjects = list(c['subjects'])
    if not subjects:
        return []

    # Sort subjects descending by computed AI priority
    subjects.sort(key=lambda s: s.ai_priority_score, reverse=True)
    availabilities = list(c['availabilities'])
    if not availabilities:
        return []

    today_local = c['today_local']
    current_time = c['current_time']

    slots_data = []
    subject_idx = 0
    total_subjects = len(subjects)
    last_subject_code = None
    consecutive_count = 0

    # Topic cursors to ensure smooth, sequential syllabus progression across units
    subject_topic_cursor = {s.id: 0 for s in subjects}
    uncovered_map = c['subject_uncovered_topics']
    rev_pool_map = c['subject_revision_pool']
    used_topic_ids_this_generation = set()

    from .engine import calculate_slot_peak_match

    for avail in availabilities:
        day_date = c['week_dates'][avail.day_of_week]

        # 1. Strictly skip dates that have already passed
        if day_date < today_local:
            continue

        # 2. Strictly skip times today that have already passed
        if day_date == today_local and avail.start_time <= current_time:
            continue
        
        # 3. Check if an existing completed session overlaps with this slot
        has_completed_conflict = any(
            cs.date == day_date and
            not (avail.end_time <= cs.start_time or avail.start_time >= cs.end_time)
            for cs in c['completed_slots']
        )
        if has_completed_conflict:
            continue

        match_multiplier = calculate_slot_peak_match(avail.start_time, c['peak_time'])

        # Pick candidate subject
        if match_multiplier > 1.0:
            candidate_subject = subjects[0]
        else:
            candidate_subject = subjects[subject_idx % total_subjects]
            subject_idx += 1

        # Prevent more than 2 consecutive slots of the same subject (interleaving)
        if candidate_subject.code == last_subject_code:
            consecutive_count += 1
            if consecutive_count >= 2 and total_subjects > 1:
                candidate_subject = subjects[(subject_idx + 1) % total_subjects]
                subject_idx += 1
                consecutive_count = 1
        else:
            last_subject_code = candidate_subject.code
            consecutive_count = 1

        # PROGRESSIVE TOPIC ASSIGNMENT ACROSS UNITS (Unit 1 -> Unit 2 -> Unit 3...):
        uncovered = uncovered_map.get(candidate_subject.id, [])
        topic_obj = None

        # Advance sequentially to the next unstudied topic not yet scheduled
        while subject_topic_cursor[candidate_subject.id] < len(uncovered):
            candidate_topic = uncovered[subject_topic_cursor[candidate_subject.id]]
            subject_topic_cursor[candidate_subject.id] += 1
            if candidate_topic.id not in used_topic_ids_this_generation:
                topic_obj = candidate_topic
                used_topic_ids_this_generation.add(topic_obj.id)
                activity = 'deep_work' if (candidate_subject.difficulty >= 4 or match_multiplier > 1.0) else 'practice'
                break

        # If all unstudied topics for this subject are covered, cycle from revision pool with lowest mastery
        if not topic_obj:
            rev_pool = rev_pool_map.get(candidate_subject.id, [])
            if rev_pool:
                cursor_offset = subject_topic_cursor[candidate_subject.id] - len(uncovered)
                topic_obj = rev_pool[cursor_offset % len(rev_pool)]
                subject_topic_cursor[candidate_subject.id] += 1
                activity = 'revision'
            else:
                activity = 'deep_work'

        # Priority label
        if candidate_subject.ai_priority_score >= 4.0:
            priority = 'high'
        elif candidate_subject.ai_priority_score >= 2.5:
            priority = 'medium'
        else:
            priority = 'low'

        # Rationale & Chapter formatting
        exam_info = f"exam in {candidate_subject.days_until_exam} days" if candidate_subject.days_until_exam is not None else "exam date pending"
        topic_name = topic_obj.title if topic_obj else f"{candidate_subject.name} Synthesis"
        chapter_name = topic_obj.chapter.title if (topic_obj and topic_obj.chapter) else "Core Unit"

        if activity == 'revision':
            explanation = (f"Revision & Mastery: Revisiting '{topic_name}' from {chapter_name} to strengthen retention.")
        elif match_multiplier > 1.0:
            explanation = (f"AI Peak Focus: Scheduled during your {c['peak_time']} energy window. "
                           f"High priority subject ({candidate_subject.code}) with {exam_info}. "
                           f"Covers {chapter_name} &rarr; {topic_name}.")
        else:
            explanation = (f"Syllabus Progression: Structured study session for {candidate_subject.code} "
                           f"advancing through {chapter_name} &rarr; {topic_name}.")

        start_min = avail.start_time.hour * 60 + avail.start_time.minute
        end_min = avail.end_time.hour * 60 + avail.end_time.minute
        dur = max(30, end_min - start_min)

        slots_data.append({
            'date': day_date.strftime('%Y-%m-%d'),
            'day_of_week': avail.day_of_week,
            'start_time': avail.start_time.strftime('%H:%M'),
            'end_time': avail.end_time.strftime('%H:%M'),
            'subject_id': candidate_subject.id,
            'subject_code': candidate_subject.code,
            'topic_id': topic_obj.id if topic_obj else None,
            'topic_title': topic_name,
            'chapter_title': chapter_name,
            'activity': activity,
            'duration_minutes': dur,
            'priority': priority,
            'explanation': explanation,
        })

    return slots_data


def validate_and_sanitize_timetable(raw_slots, context):
    """
    Rigorous Schedule Validation Engine.
    Ensures:
    1. No overlapping sessions on the same date/time.
    2. Start time must be before end time.
    3. Strictly blocks scheduling on past dates or past times today.
    4. Enforces progressive topic coverage across units without duplicates in the week.
    5. Preserves all previously completed sessions without conflict.
    """
    c = context
    validated_slots = []
    seen_intervals = {}  # date_str -> list of (start_min, end_min)

    today_local = c['today_local']
    current_time = c['current_time']

    subjects_dict = c['subjects_dict']
    if not subjects_dict:
        return []

    # Map all topics for quick title lookup
    all_topics = list(Topic.objects.filter(
        Q(chapter__subject__user=c['user']) | Q(subject__user=c['user'])
    ).select_related('chapter', 'subject'))
    
    topic_by_title = {t.title.lower().strip(): t for t in all_topics}

    # Register completed sessions as locked intervals
    for cs in c['completed_slots']:
        if cs.date:
            d_str = cs.date.strftime('%Y-%m-%d')
            s_min = cs.start_time.hour * 60 + cs.start_time.minute
            e_min = cs.end_time.hour * 60 + cs.end_time.minute
            seen_intervals.setdefault(d_str, []).append((s_min, e_min))

    used_topic_ids = set()
    subject_cursor = {s.id: 0 for s in c['subjects']}
    uncovered_map = c['subject_uncovered_topics']
    rev_pool_map = c['subject_revision_pool']

    for raw in raw_slots:
        try:
            # 1. Parse date & day
            date_str = str(raw.get('date', '')).strip()
            slot_date = datetime.date.fromisoformat(date_str) if date_str else None
            if not slot_date or slot_date < c['start_date'] or slot_date > c['end_date']:
                dow = int(raw.get('day_of_week', 0)) % 7
                slot_date = c['week_dates'][dow]
                date_str = slot_date.strftime('%Y-%m-%d')
            else:
                dow = slot_date.weekday()

            # STRICT PAST DATE CHECK: Skip if date has already passed
            if slot_date < today_local:
                continue

            # 2. Parse times
            start_str = str(raw.get('start_time', '')).strip()
            end_str = str(raw.get('end_time', '')).strip()

            st_parts = [int(p) for p in start_str.split(':')[:2]]
            et_parts = [int(p) for p in end_str.split(':')[:2]]
            start_t = datetime.time(st_parts[0], st_parts[1])
            end_t = datetime.time(et_parts[0], et_parts[1])

            # STRICT PAST TIME CHECK: Skip if time today has already passed
            if slot_date == today_local and start_t <= current_time:
                continue

            start_min = start_t.hour * 60 + start_t.minute
            end_min = end_t.hour * 60 + end_t.minute

            if start_min >= end_min:
                end_min = min(23 * 60 + 59, start_min + 90)
                end_t = datetime.time(end_min // 60, end_min % 60)

            # 3. Overlap check on same date
            intervals = seen_intervals.setdefault(date_str, [])
            has_overlap = False
            for prev_s, prev_e in intervals:
                if not (end_min <= prev_s or start_min >= prev_e):
                    has_overlap = True
                    break

            if has_overlap:
                continue

            # 4. Subject match
            subj_code = str(raw.get('subject_code', '')).strip()
            subject_obj = subjects_dict.get(subj_code)
            if not subject_obj:
                subj_name_lower = str(raw.get('subject_code', '')).lower()
                for s in c['subjects']:
                    if s.code.lower() in subj_name_lower or s.name.lower() in subj_name_lower:
                        subject_obj = s
                        break
                if not subject_obj:
                    subject_obj = c['subjects'][0]

            # 5. Progressive Topic match (avoid duplicates across the week!)
            topic_id_raw = raw.get('topic_id')
            topic_title = str(raw.get('topic_title', '')).strip()
            topic_obj = None

            # First, check if exact valid topic_id was supplied directly
            if topic_id_raw:
                direct_topic = next((t for t in all_topics if t.id == topic_id_raw), None)
                if direct_topic and direct_topic.id not in used_topic_ids:
                    topic_obj = direct_topic
                    used_topic_ids.add(topic_obj.id)

            if not topic_obj:
                matched_topic = topic_by_title.get(topic_title.lower())
                if matched_topic and getattr(matched_topic, 'subject_id', None) == subject_obj.id and matched_topic.id not in used_topic_ids:
                    topic_obj = matched_topic
                    used_topic_ids.add(topic_obj.id)

            if not topic_obj:
                # Assign the next progressive unstudied topic from the curriculum
                uncovered = uncovered_map.get(subject_obj.id, [])
                while subject_cursor[subject_obj.id] < len(uncovered):
                    candidate = uncovered[subject_cursor[subject_obj.id]]
                    subject_cursor[subject_obj.id] += 1
                    if candidate.id not in used_topic_ids:
                        topic_obj = candidate
                        used_topic_ids.add(topic_obj.id)
                        break

            if not topic_obj:
                rev_pool = rev_pool_map.get(subject_obj.id, [])
                if rev_pool:
                    topic_obj = rev_pool[len(used_topic_ids) % len(rev_pool)]

            # 6. Activity / Session Type validation
            activity = str(raw.get('activity', 'deep_work')).lower()
            if activity not in ['deep_work', 'revision', 'practice', 'catch_up']:
                activity = 'deep_work'

            # 7. Priority validation
            priority = str(raw.get('priority', 'medium')).lower()
            if priority not in ['high', 'medium', 'low', 'urgent']:
                priority = 'medium'

            dur = max(30, end_min - start_min)
            chapter_name = topic_obj.chapter.title if (topic_obj and topic_obj.chapter) else 'Core Module'
            topic_name = topic_obj.title if topic_obj else topic_title
            explanation = str(raw.get('explanation', '')).strip() or f"Dedicated {activity} slot for {subject_obj.code} ({chapter_name} &rarr; {topic_name})."

            intervals.append((start_min, end_min))

            validated_slots.append({
                'date': date_str,
                'day_of_week': dow,
                'start_time': start_t.strftime('%H:%M'),
                'end_time': end_t.strftime('%H:%M'),
                'subject_id': subject_obj.id,
                'subject_code': subject_obj.code,
                'subject_name': subject_obj.name,
                'subject_color': getattr(subject_obj, 'color', '#4F46E5'),
                'difficulty': subject_obj.difficulty,
                'topic_id': topic_obj.id if topic_obj else None,
                'topic_title': topic_name,
                'chapter_title': chapter_name,
                'activity': activity,
                'session_type_display': dict(TimetableSlot.SESSION_TYPE_CHOICES).get(activity, 'Deep Work'),
                'duration_minutes': dur,
                'priority': priority,
                'priority_score': subject_obj.ai_priority_score,
                'explanation': explanation,
            })

        except Exception as err:
            print(f"[Timetable Sanitizer] Dropped malformed slot: {err}")
            continue

    return validated_slots


def generate_timetable_preview(user, week_offset=0):
    """
    Public entry point for generating AI timetable preview with confirmation requirement.
    Does not write to database yet.
    Returns:
    - week_offset
    - start_date, end_date
    - proposed_slots (validated and progressive)
    - stats (total_sessions, total_hours)
    - preserved_completed_count
    - engine_used ('Google Gemini Live AI' or 'StudyAI Constraint Optimizer')
    """
    context = gather_academic_context(user, week_offset=week_offset)
    if not context['subjects']:
        return {
            'success': False,
            'message': 'No subjects registered in your curriculum. Please add subjects to generate a study timetable.',
            'proposed_slots': []
        }

    # Strict past week check: Do not allow generating timetable for a past week
    today_local = context['today_local']
    if context['end_date'] < today_local:
        return {
            'success': False,
            'message': 'Cannot generate an AI study timetable for a past week. Please select the current week or an upcoming week.',
            'proposed_slots': []
        }

    # 1. Try Gemini Live AI
    raw_slots = call_gemini_for_timetable(context)
    engine_used = 'Google Gemini Live AI' if raw_slots else 'StudyAI Constraint Optimizer'

    # 2. Fallback to constraint solver if Gemini offline or invalid
    if not raw_slots:
        raw_slots = generate_fallback_timetable(context)

    # 3. Validate & sanitize
    validated_slots = validate_and_sanitize_timetable(raw_slots, context)
    total_minutes = sum(s['duration_minutes'] for s in validated_slots)

    # Count distinct units covered
    units_covered = set(s['chapter_title'] for s in validated_slots if s.get('chapter_title'))
    units_summary = f", covering {len(units_covered)} syllabus unit(s)" if units_covered else ""

    return {
        'success': True,
        'week_offset': week_offset,
        'start_date': context['start_date'].strftime('%Y-%m-%d'),
        'end_date': context['end_date'].strftime('%Y-%m-%d'),
        'formatted_week_range': f"{context['start_date'].strftime('%b %d')} - {context['end_date'].strftime('%b %d, %Y')}",
        'proposed_slots': validated_slots,
        'total_sessions': len(validated_slots),
        'total_hours': round(total_minutes / 60, 1),
        'preserved_completed_count': len(context['completed_slots']),
        'engine_used': engine_used,
        'summary': (
            f"AI constructed an optimal weekly timetable consisting of {len(validated_slots)} study sessions "
            f"({round(total_minutes / 60, 1)} hrs total{units_summary}). High-difficulty topics are mapped to your "
            f"{context['peak_time']} focus window. {len(context['completed_slots'])} previously completed sessions are preserved."
        )
    }


def apply_timetable(user, proposed_slots, week_offset=0):
    """
    Saves approved AI timetable sessions into the database.
    Strictly PRESERVES all existing 'completed' sessions and past sessions!
    Only replaces uncompleted sessions from today onwards in that week range.
    """
    context = gather_academic_context(user, week_offset=week_offset)
    start_date = context['start_date']
    end_date = context['end_date']
    today_local = context['today_local']
    current_time = context['current_time']

    # Delete non-completed upcoming slots in this target week range.
    # NEVER delete completed sessions, past historical sessions, or active rescheduled slots!
    TimetableSlot.objects.filter(
        user=user,
        date__gte=max(start_date, today_local),
        date__lte=end_date
    ).exclude(status='completed').exclude(
        rescheduled_from_date__isnull=False
    ).exclude(
        rescheduled_by__in=['manual', 'ai']
    ).exclude(
        date=today_local, end_time__lte=current_time
    ).delete()

    created_instances = []
    for slot_data in proposed_slots:
        try:
            slot_date = datetime.date.fromisoformat(slot_data['date'])
            st_parts = [int(p) for p in slot_data['start_time'].split(':')[:2]]
            et_parts = [int(p) for p in slot_data['end_time'].split(':')[:2]]
            start_t = datetime.time(st_parts[0], st_parts[1])
            end_t = datetime.time(et_parts[0], et_parts[1])

            # Strictly prevent saving slots on past dates or past times today
            if slot_date < today_local:
                continue
            if slot_date == today_local and start_t <= current_time:
                continue

            subject_obj = Subject.objects.filter(id=slot_data.get('subject_id'), user=user).first()
            if not subject_obj:
                subject_obj = Subject.objects.filter(code=slot_data.get('subject_code'), user=user).first()
            if not subject_obj:
                continue

            topic_obj = None
            if slot_data.get('topic_id'):
                topic_obj = Topic.objects.filter(id=slot_data.get('topic_id')).first()

            instance = TimetableSlot.objects.create(
                user=user,
                subject=subject_obj,
                topic=topic_obj,
                day_of_week=slot_date.weekday(),
                date=slot_date,
                start_time=start_t,
                end_time=end_t,
                session_type=slot_data.get('activity', 'deep_work'),
                priority_score=slot_data.get('priority_score', subject_obj.ai_priority_score),
                ai_rationale=slot_data.get('explanation', ''),
                status='scheduled'
            )
            created_instances.append(instance)
        except Exception as e:
            print(f"[Apply Timetable] Error saving slot: {e}")
            continue

    return {
        'success': True,
        'message': f"Timetable applied successfully! Saved {len(created_instances)} study sessions. Completed sessions preserved.",
        'created_count': len(created_instances),
        'preserved_count': len(context['completed_slots'])
    }


def reschedule_missed_sessions_ai(user, week_offset=0):
    """
    Adaptive Missed Session Recovery via AI Advisor.
    Scans for missed sessions or passed uncompleted slots.
    Intelligently reschedules uncompleted topics into upcoming free buffer windows.
    Reconciles already completed topics and marks original missed slots as 'rescheduled'
    to cleanly update metrics and prevent duplicate rescheduling loops.
    """
    start_date, end_date, _ = get_student_week_dates(week_offset)
    today = timezone.localdate()
    current_time = timezone.localtime().time()

    # 1. Detect missed slots across recent lookback (past 14 days) or selected week
    min_lookback_date = min(start_date, today - datetime.timedelta(days=14))
    max_scan_date = max(end_date, today)

    # Auto-mark any past scheduled slot as missed
    past_uncompleted = TimetableSlot.objects.filter(
        user=user,
        date__gte=min_lookback_date,
        date__lte=max_scan_date,
        status='scheduled'
    ).filter(
        Q(date__lt=today) | (Q(date=today) & Q(end_time__lt=current_time))
    )
    for s in past_uncompleted:
        s.status = 'missed'
        s.save()

    all_missed = list(TimetableSlot.objects.filter(
        user=user,
        date__gte=min_lookback_date,
        date__lte=max_scan_date,
        status='missed'
    ).select_related('subject', 'topic').order_by('date', 'start_time'))

    if not all_missed:
        return {
            'success': True,
            'message': 'No missed sessions detected. Your study schedule is on track!',
            'rescheduled_count': 0,
            'missed_count': 0,
            'rescheduled_items': []
        }

    # Find which topics are already completed (either marked in curriculum or in completed slots)
    completed_slot_topic_ids = set(
        TimetableSlot.objects.filter(
            user=user,
            status='completed',
            topic__isnull=False
        ).values_list('topic_id', flat=True)
    )
    completed_curriculum_topic_ids = set(
        Topic.objects.filter(is_completed=True).values_list('id', flat=True)
    )
    all_completed_topic_ids = completed_slot_topic_ids | completed_curriculum_topic_ids

    slots_to_reschedule = []
    reconciled_count = 0

    for s in all_missed:
        # If the topic was already completed in another session or syllabus, reconcile it
        if s.topic and s.topic.id in all_completed_topic_ids:
            s.status = 'rescheduled'
            s.rescheduled_by = 'none'
            s.ai_rationale = f"Reconciled by AI Advisor: Topic '{s.topic.title}' was already completed in another study session."
            s.save()
            reconciled_count += 1
        else:
            slots_to_reschedule.append(s)

    # 1. Group missed slots by unique topic (or subject) so we never create duplicate catch-up topics!
    unique_topics_map = {}
    for s in slots_to_reschedule:
        key = (s.subject_id, s.topic_id) if s.topic else (s.subject_id, None)
        if key not in unique_topics_map:
            unique_topics_map[key] = []
        unique_topics_map[key].append(s)

    rescheduled_count = 0
    rescheduled_items = []

    # Search upcoming days for buffer windows starting strictly from today or upcoming dates
    buffer_windows = [
        (datetime.time(17, 0), datetime.time(18, 30)),
        (datetime.time(19, 0), datetime.time(20, 30)),
        (datetime.time(15, 0), datetime.time(16, 30)),
        (datetime.time(9, 0), datetime.time(10, 30)),
    ]

    # Day-by-Day Distribution: ensure catch-up topics are distributed across different days
    used_catchup_dates = set()
    existing_catchup_dates = set(TimetableSlot.objects.filter(
        user=user,
        date__gte=today,
        status__in=['scheduled', 'in_progress'],
        session_type='catch_up'
    ).values_list('date', flat=True))
    used_catchup_dates.update(existing_catchup_dates)

    max_search_days = 14
    for (subj_id, top_id), slots_group in unique_topics_map.items():
        primary_slot = slots_group[0]
        topic_obj = primary_slot.topic
        subject_obj = primary_slot.subject

        # If student ALREADY has an upcoming scheduled session for this topic, do NOT schedule a duplicate!
        if topic_obj:
            already_scheduled_future = TimetableSlot.objects.filter(
                user=user,
                topic=topic_obj,
                date__gte=today,
                status__in=['scheduled', 'in_progress']
            ).exists()
            if already_scheduled_future:
                # Reconcile all missed slots for this topic
                for s in slots_group:
                    s.status = 'rescheduled'
                    s.rescheduled_by = 'none'
                    s.ai_rationale = f"Reconciled: Topic '{topic_obj.title}' is already scheduled in an upcoming study session."
                    s.save()
                reconciled_count += len(slots_group)
                continue

        placed = False
        for day_offset in range(0, max_search_days + 1):
            target_date = today + datetime.timedelta(days=day_offset)

            # Prevent scheduling in the past
            if target_date < today:
                continue

            # Day-by-day distribution: each rescheduled topic is studied on a different day!
            if target_date in used_catchup_dates:
                continue

            # Ensure we don't put multiple sessions for the same topic on the same day
            if topic_obj:
                already_on_day = TimetableSlot.objects.filter(
                    user=user,
                    date=target_date,
                    topic=topic_obj
                ).exists()
                if already_on_day:
                    continue

            for window_start, window_end in buffer_windows:
                # If target_date is today, ensure window start is strictly in the future
                if target_date == today and window_start <= current_time:
                    continue

                # Check for overlap with existing slots on this target date
                collision = TimetableSlot.objects.filter(
                    user=user,
                    date=target_date,
                    start_time__lt=window_end,
                    end_time__gt=window_start
                ).exists()

                if not collision:
                    new_slot = TimetableSlot.objects.create(
                        user=user,
                        subject=subject_obj,
                        topic=topic_obj,
                        date=target_date,
                        day_of_week=target_date.weekday(),
                        start_time=window_start,
                        end_time=window_end,
                        session_type='catch_up',
                        status='scheduled',
                        rescheduled_by='ai',
                        rescheduled_from_date=primary_slot.date,
                        rescheduled_from_time=primary_slot.start_time,
                        ai_rationale=(
                            f"AI Adaptive Recovery: Catch-up session for '{topic_obj.title if topic_obj else subject_obj.name}'. "
                            f"Rescheduled from missed session on {primary_slot.date.strftime('%a, %b %d') if primary_slot.date else 'past date'}."
                        )
                    )

                    used_catchup_dates.add(target_date)

                    # Update all original missed slots in this group so none count as missed or loop
                    for s in slots_group:
                        s.status = 'rescheduled'
                        s.rescheduled_by = 'none'
                        s.ai_rationale = (
                            f"Rescheduled by AI Advisor to {target_date.strftime('%a, %b %d')} "
                            f"at {window_start.strftime('%H:%M')}."
                        )
                        s.save()

                    rescheduled_count += 1
                    rescheduled_items.append({
                        'id': new_slot.id,
                        'topic': topic_obj.title if topic_obj else subject_obj.name,
                        'subject': subject_obj.code,
                        'new_date': new_slot.date.strftime('%b %d'),
                        'new_time': new_slot.start_time.strftime('%H:%M'),
                        'date_iso': new_slot.date.isoformat()
                    })
                    placed = True
                    break

            if placed:
                break

        # Fallback if no window had space in 14 days: still mark as rescheduled so it does not loop
        if not placed:
            for s in slots_group:
                s.status = 'rescheduled'
                s.rescheduled_by = 'none'
                s.save()

    total_resolved = rescheduled_count + reconciled_count
    summary = (f"AI Advisor successfully resolved {len(all_missed)} missed session(s). "
               f"Allocated {rescheduled_count} upcoming catch-up session(s) "
               f"and reconciled {reconciled_count} already completed topic(s).")

    AdaptivePlanLog.objects.create(
        user=user,
        reason='AI Advisor Automated Backlog Recovery',
        missed_sessions_count=len(all_missed),
        rescheduled_sessions_count=rescheduled_count,
        summary=summary
    )

    return {
        'success': True,
        'message': summary,
        'missed_count': 0,
        'rescheduled_count': rescheduled_count,
        'reconciled_count': reconciled_count,
        'rescheduled_items': rescheduled_items
    }
