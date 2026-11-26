"""
Scikit-learn Recommendation Model for Student Behavioral Clustering and Strategy Prediction.
"""

import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from tracker.models import StudySession
from curriculum.models import Subject, Topic


# Pre-defined academic cluster archetypes
ARCHETYPES = {
    0: {
        'title': 'Deep Flow Diver (High Focus & Long Blocks)',
        'description': 'You thrive during long, uninterrupted analytical deep-work sessions. Maintain continuous concentration with active retrieval drills.',
        'strategy': 'Feynman Technique & Proof Deconstruction',
        'recommended_pomodoro_interval': '50 mins focus, 10 mins break',
        'retention_tactic': 'Elaborative Interrogation: Ask "Why is this theorem or algorithm invariant under all conditions?"'
    },
    1: {
        'title': 'High-Friction Sprinter (Prone to Distraction & Inertia)',
        'description': 'Starting is your primary barrier. Once in motion, momentum builds, but frequent phone or ambient distractions disrupt flow.',
        'strategy': '5-Minute Activation Protocol & Strict Friction Inversion',
        'recommended_pomodoro_interval': '20 mins focus, 5 mins break',
        'retention_tactic': 'Physical phone separation + single-task browser isolation.'
    },
    2: {
        'title': 'Exam-Sprint Tactician (High Stakes & Deadline Driven)',
        'description': 'Under impending examination pressure with syllabus ground to cover. Focus on high-yield testable questions over passive reading.',
        'strategy': 'SuperMemo SM-2 Spaced Retrieval & Past Exam Simulations',
        'recommended_pomodoro_interval': '35 mins focus, 5 mins break',
        'retention_tactic': 'Closed-book flashcard drills and timed practice quizzes.'
    },
    3: {
        'title': 'Balanced Interleaving Achiever',
        'description': 'Steady academic pacing across core departmental subjects with high consistency and manageable cognitive fatigue.',
        'strategy': 'Cognitive Interleaving & Spaced Distribution',
        'recommended_pomodoro_interval': '25 mins focus, 5 mins break (Standard Pomodoro)',
        'retention_tactic': 'Alternate analytical coding with theoretical reading across alternating study blocks.'
    }
}


def run_sklearn_recommendation(user):
    """
    Fits and predicts student archetype using Scikit-Learn KMeans clustering.
    Extracts features from real student study history and user profile.
    """
    profile = getattr(user, 'profile', None)
    sessions = StudySession.objects.filter(user=user)

    daily_goal = float(profile.daily_study_goal_hours) if profile else 4.0
    procrastination_map = {'low': 0, 'medium': 1, 'high': 2}
    procrastination_val = procrastination_map.get(getattr(profile, 'procrastination_tendency', 'medium'), 1)

    if sessions.exists():
        avg_duration = float(np.mean([s.duration_minutes for s in sessions]))
        avg_rating = float(np.mean([s.productivity_rating for s in sessions]))
        avg_distractions = float(np.mean([s.distraction_count for s in sessions]))
    else:
        avg_duration = 25.0
        avg_rating = 4.0
        avg_distractions = 1.0

    total_topics = Topic.objects.filter(chapter__subject__user=user).count()
    completed_topics = Topic.objects.filter(chapter__subject__user=user, is_completed=True).count()
    completion_ratio = (completed_topics / total_topics) if total_topics > 0 else 0.5

    # Feature vector: [daily_goal, avg_duration, avg_rating, avg_distractions, completion_ratio, procrastination_val]
    user_features = np.array([daily_goal, avg_duration, avg_rating, avg_distractions, completion_ratio, procrastination_val])

    # Reference training dataset representing student behavior benchmarks
    X_train = np.array([
        # Archetype 0: Deep Flow
        [5.0, 60.0, 4.8, 0.2, 0.8, 0],
        [6.0, 75.0, 4.7, 0.4, 0.85, 0],
        [4.5, 55.0, 4.6, 0.5, 0.75, 0],
        # Archetype 1: High Friction
        [2.5, 20.0, 2.8, 3.5, 0.3, 2],
        [3.0, 25.0, 3.0, 4.0, 0.35, 2],
        [2.0, 15.0, 2.5, 3.0, 0.25, 2],
        # Archetype 2: Exam Sprint
        [6.0, 45.0, 3.9, 1.8, 0.45, 1],
        [5.5, 40.0, 4.0, 1.5, 0.50, 1],
        [7.0, 50.0, 3.8, 2.0, 0.40, 1],
        # Archetype 3: Balanced
        [4.0, 30.0, 4.2, 1.0, 0.65, 1],
        [3.5, 35.0, 4.3, 0.8, 0.70, 0],
        [4.0, 30.0, 4.0, 1.2, 0.60, 1],
    ])

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    user_scaled = scaler.transform(user_features.reshape(1, -1))

    # KMeans clustering with 4 archetypes
    kmeans = KMeans(n_clusters=4, random_state=42, n_init=10)
    kmeans.fit(X_train_scaled)

    cluster_id = int(kmeans.predict(user_scaled)[0])
    archetype = ARCHETYPES.get(cluster_id, ARCHETYPES[3])

    return {
        'success': True,
        'model_name': 'Scikit-Learn KMeans Clustering & Archetype Profiler',
        'cluster_id': cluster_id,
        'archetype_title': archetype['title'],
        'description': archetype['description'],
        'strategy': archetype['strategy'],
        'recommended_pomodoro_interval': archetype['recommended_pomodoro_interval'],
        'retention_tactic': archetype['retention_tactic'],
        'metrics_used': {
            'daily_goal_hours': daily_goal,
            'avg_duration_mins': round(avg_duration, 1),
            'avg_focus_rating': round(avg_rating, 2),
            'avg_distractions': round(avg_distractions, 1),
            'syllabus_completion_ratio': round(completion_ratio, 2),
        }
    }
