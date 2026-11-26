"""
APScheduler Background Task Engine for Automated Deadlines, Reminders, and Adaptive Slippage Checks.
"""

import os
from datetime import timedelta
from django.utils import timezone
from apscheduler.schedulers.background import BackgroundScheduler

_scheduler = None


def check_exam_deadlines_and_reminders():
    """Periodic job: Scans upcoming exam dates (<= 7 days) and creates notifications."""
    try:
        from curriculum.models import Subject
        from analytics.models import Notification

        today = timezone.localdate()
        upcoming_subjects = Subject.objects.filter(exam_date__isnull=False)

        for subj in upcoming_subjects:
            days = (subj.exam_date - today).days
            if 0 <= days <= 7:
                # Check if notification already created today
                exists = Notification.objects.filter(
                    user=subj.user,
                    notification_type='deadline',
                    title__contains=subj.code,
                    created_at__date=today
                ).exists()

                if not exists:
                    Notification.objects.create(
                        user=subj.user,
                        title=f"High-Stakes Exam Alert: {subj.code} in {days} Days!",
                        message=f"{subj.name} final examination is in {days} day(s). The AI Planner recommends reviewing due flashcards and practice problems immediately.",
                        notification_type='deadline',
                        link='/planner/'
                    )
    except Exception as e:
        print(f"[APScheduler] Error in check_exam_deadlines: {e}")


def check_missed_study_slippage():
    """Periodic job: Scans for missed study slots and alerts student to run adaptive replanning."""
    try:
        from planner.models import TimetableSlot
        from analytics.models import Notification

        now = timezone.now()
        current_day = now.weekday()
        current_time = now.time()

        # Check for slots earlier today that were missed
        missed = TimetableSlot.objects.filter(
            status='scheduled',
            day_of_week=current_day,
            end_time__lt=current_time
        )

        for slot in missed:
            slot.status = 'missed'
            slot.save()

            Notification.objects.create(
                user=slot.user,
                title=f"Slippage Detected: Missed {slot.subject.code} Session",
                message=f"You missed your scheduled focus session for {slot.subject.code}. Click to trigger Adaptive Rebalance.",
                notification_type='schedule_alert',
                link='/planner/'
            )
    except Exception as e:
        print(f"[APScheduler] Error in check_missed_study_slippage: {e}")


def start_academic_scheduler():
    """Initializes APScheduler background daemon."""
    global _scheduler
    # Avoid running multiple scheduler instances in Django dev server with reload
    if os.environ.get('RUN_MAIN') != 'true' and os.environ.get('WERKZEUG_RUN_MAIN') != 'true':
        # If in reloader parent process, don't start
        pass

    if _scheduler is None:
        _scheduler = BackgroundScheduler()
        _scheduler.add_job(check_exam_deadlines_and_reminders, 'interval', minutes=60, id='exam_deadlines_job')
        _scheduler.add_job(check_missed_study_slippage, 'interval', minutes=30, id='slippage_check_job')
        _scheduler.start()
        print("[APScheduler] Background academic reminder & adaptive monitor started successfully.")


def stop_academic_scheduler():
    global _scheduler
    if _scheduler and _scheduler.running:
        _scheduler.shutdown(wait=False)
        _scheduler = None
