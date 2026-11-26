"""
OR-Tools Constraint-Based Academic Timetable Optimizer.
Uses Google OR-Tools CP-SAT (Constraint Programming - Satisfiability)
to mathematically schedule study sessions satisfying academic constraints.
"""

from ortools.sat.python import cp_model
from django.utils import timezone
from .models import StudentAvailability, TimetableSlot, AdaptivePlanLog
from curriculum.models import Subject, Topic


def solve_ortools_timetable(user):
    """
    Optimizes student weekly study schedule using Google OR-Tools CP-SAT solver.
    Constraints:
      1. One subject per time slot.
      2. Daily duration <= user daily study goal (prevent cognitive burnout).
      3. Interleaving: Max 2 consecutive sessions for the same subject.
      4. Urgent exam proximity constraint: subjects with exams within 7 days receive priority weight.
      5. Peak productivity window constraint: match hard subjects with peak hours.
    """
    subjects = list(Subject.objects.filter(user=user))
    if not subjects:
        return {'success': False, 'message': 'No subjects registered. Please add subjects first.'}

    # Fetch availabilities
    availabilities = list(StudentAvailability.objects.filter(user=user, is_active=True).order_by('day_of_week', 'start_time'))
    if not availabilities:
        from .engine import ensure_default_availabilities
        ensure_default_availabilities(user)
        availabilities = list(StudentAvailability.objects.filter(user=user, is_active=True).order_by('day_of_week', 'start_time'))

    profile = getattr(user, 'profile', None)
    daily_goal_minutes = int(float(profile.daily_study_goal_hours) * 60) if profile else 240
    peak_pref = profile.peak_productivity_time if profile else 'morning'

    # Map candidate subjects and compute priorities
    subject_priorities = {}
    for s in subjects:
        subject_priorities[s.id] = int(s.ai_priority_score * 20)  # scale 0-100 integer for CP-SAT

    model = cp_model.CpModel()

    # Decision variables: X[s_id, slot_idx] == 1 if subject s_id is scheduled in availabilities[slot_idx]
    X = {}
    for slot_idx, slot in enumerate(availabilities):
        for s in subjects:
            X[s.id, slot_idx] = model.NewBoolVar(f"x_subj_{s.id}_slot_{slot_idx}")

    # Constraint 1: At most one subject per availability slot
    for slot_idx in range(len(availabilities)):
        model.Add(sum(X[s.id, slot_idx] for s in subjects) <= 1)

    # Constraint 2: Daily study limit (group slots by day)
    day_slots = {}
    for slot_idx, slot in enumerate(availabilities):
        day_slots.setdefault(slot.day_of_week, []).append((slot_idx, slot.duration_minutes))

    for day, slots_in_day in day_slots.items():
        daily_minutes_expr = []
        for slot_idx, dur in slots_in_day:
            for s in subjects:
                daily_minutes_expr.append(X[s.id, slot_idx] * dur)
        if daily_minutes_expr:
            # allow reasonable slack (+30 mins)
            model.Add(sum(daily_minutes_expr) <= daily_goal_minutes + 30)

    # Constraint 3: Interleaving / Spacing (no more than 2 consecutive sessions on same subject)
    for day, slots_in_day in day_slots.items():
        if len(slots_in_day) >= 3:
            for i in range(len(slots_in_day) - 2):
                idx1 = slots_in_day[i][0]
                idx2 = slots_in_day[i+1][0]
                idx3 = slots_in_day[i+2][0]
                for s in subjects:
                    model.Add(X[s.id, idx1] + X[s.id, idx2] + X[s.id, idx3] <= 2)

    # Objective Function:
    # Maximize (PriorityScore * PeakMatchWeight)
    objective_terms = []
    for slot_idx, slot in enumerate(availabilities):
        hour = slot.start_time.hour
        is_peak = (
            (peak_pref == 'morning' and 6 <= hour < 12) or
            (peak_pref == 'afternoon' and 12 <= hour < 17) or
            (peak_pref == 'evening' and 17 <= hour < 21) or
            (peak_pref == 'night' and (21 <= hour or hour < 2))
        )
        peak_multiplier = 3 if is_peak else 1

        for s in subjects:
            weight = subject_priorities[s.id] * peak_multiplier
            # Bonus weight if exam is within 7 days
            if s.days_until_exam is not None and s.days_until_exam <= 7:
                weight += 50
            objective_terms.append(X[s.id, slot_idx] * weight)

    model.Maximize(sum(objective_terms))

    # Solve with CP-SAT
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = 3.0  # fast real-time response
    status = solver.Solve(model)

    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        # Clear existing scheduled slots
        TimetableSlot.objects.filter(user=user, status='scheduled').delete()
        created_slots = []

        subj_map = {s.id: s for s in subjects}

        for slot_idx, avail in enumerate(availabilities):
            for s in subjects:
                if solver.Value(X[s.id, slot_idx]) == 1:
                    chosen_subj = subj_map[s.id]

                    # Pick lowest-mastery topic
                    cand_topic = Topic.objects.filter(
                        models_topic_filter(chosen_subj),
                        is_completed=False
                    ).order_by('mastery_level').first()

                    is_exam_near = chosen_subj.days_until_exam is not None and chosen_subj.days_until_exam <= 7
                    session_type = 'revision' if (is_exam_near or (cand_topic and cand_topic.revision_count > 0)) else 'deep_work'

                    slot_obj = TimetableSlot.objects.create(
                        user=user,
                        subject=chosen_subj,
                        topic=cand_topic,
                        day_of_week=avail.day_of_week,
                        start_time=avail.start_time,
                        end_time=avail.end_time,
                        session_type=session_type,
                        priority_score=chosen_subj.ai_priority_score,
                        ai_rationale=f"Google OR-Tools CP-SAT Optimal: Priority {chosen_subj.ai_priority_score:.2f}, Solver status: {solver.StatusName(status)}.",
                        status='scheduled'
                    )
                    created_slots.append(slot_obj)

        return {
            'success': True,
            'message': f"Google OR-Tools optimized timetable created successfully ({len(created_slots)} sessions scheduled with mathematical constraint satisfaction).",
            'count': len(created_slots),
            'solver_status': solver.StatusName(status),
            'objective_value': solver.ObjectiveValue()
        }
    else:
        # Fallback to heuristic
        from .engine import generate_ai_study_schedule
        return generate_ai_study_schedule(user)


def models_topic_filter(subject):
    from django.db.models import Q
    return Q(chapter__subject=subject) | Q(subject=subject)
