"""
Pandas & NumPy Analytical Engine for Student Performance & Study Habit Analysis.
"""

import pandas as pd
import numpy as np
from django.utils import timezone
from tracker.models import StudySession, StudyLog, DistractionLog
from curriculum.models import Subject, Topic
from tasks.models import Task


def run_pandas_study_analysis(user):
    """
    Analyzes student study patterns using Pandas and NumPy:
    - Session duration variance & standard deviation (NumPy)
    - Moving averages of study time (Pandas)
    - Subject-wise aggregation and efficiency scores
    - Distraction impact analysis
    - Procrastination index calculation
    """
    sessions = list(StudySession.objects.filter(user=user).values(
        'id', 'subject__code', 'subject__name', 'duration_minutes',
        'productivity_rating', 'distraction_count', 'start_time', 'session_mode'
    ))

    if not sessions:
        return {
            'has_data': False,
            'summary': 'No study sessions logged yet to perform Pandas/NumPy analysis.'
        }

    df = pd.DataFrame(sessions)
    df['start_time'] = pd.to_datetime(df['start_time'])
    df['date'] = df['start_time'].dt.date

    # 1. NumPy Numerical Calculations
    durations = df['duration_minutes'].to_numpy(dtype=float)
    ratings = df['productivity_rating'].to_numpy(dtype=float)
    distractions = df['distraction_count'].to_numpy(dtype=float)

    mean_duration = float(np.mean(durations))
    std_duration = float(np.std(durations)) if len(durations) > 1 else 0.0
    mean_rating = float(np.mean(ratings))
    variance_rating = float(np.var(ratings)) if len(ratings) > 1 else 0.0

    # Correlation between session duration and distraction count
    if len(durations) > 2 and np.std(distractions) > 0:
        correlation_dur_dist = float(np.corrcoef(durations, distractions)[0, 1])
    else:
        correlation_dur_dist = 0.0

    # 2. Pandas Aggregation by Subject
    subject_group = df.groupby(['subject__code', 'subject__name']).agg(
        total_minutes=('duration_minutes', 'sum'),
        avg_rating=('productivity_rating', 'mean'),
        total_distractions=('distraction_count', 'sum'),
        session_count=('id', 'count')
    ).reset_index()

    subject_group['total_hours'] = np.round(subject_group['total_minutes'] / 60.0, 1)
    subject_group['avg_rating'] = np.round(subject_group['avg_rating'], 2)
    subject_stats = subject_group.to_dict(orient='records')

    # 3. Pandas Daily Time Series & Rolling Moving Average
    daily_group = df.groupby('date')['duration_minutes'].sum().reset_index()
    daily_group['hours'] = np.round(daily_group['duration_minutes'] / 60.0, 1)
    daily_group['rolling_3d_avg'] = np.round(daily_group['hours'].rolling(window=2, min_periods=1).mean(), 1)
    daily_trend = daily_group.to_dict(orient='records')

    # 4. Procrastination & Backlog Risk Metric (using Tasks + StudyLog)
    overdue_tasks = Task.objects.filter(user=user, status__in=['todo', 'in_progress'], due_date__lt=timezone.now()).count()
    total_distractions_sum = int(np.sum(distractions))
    procrastination_index = min(100, int((overdue_tasks * 18) + (total_distractions_sum * 3)))

    return {
        'has_data': True,
        'total_sessions': len(df),
        'total_hours': float(np.round(np.sum(durations) / 60.0, 1)),
        'mean_session_duration_mins': round(mean_duration, 1),
        'std_session_duration': round(std_duration, 1),
        'mean_productivity_rating': round(mean_rating, 2),
        'variance_rating': round(variance_rating, 2),
        'correlation_duration_distraction': round(correlation_dur_dist, 3),
        'procrastination_index': procrastination_index,
        'subject_stats': subject_stats,
        'daily_trend': [{'date': str(d['date']), 'hours': d['hours'], 'rolling_avg': d['rolling_3d_avg']} for d in daily_trend],
    }
