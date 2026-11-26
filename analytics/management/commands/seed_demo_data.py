import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from accounts.models import StudentProfile
from curriculum.models import Subject, Chapter, Topic
from tasks.models import Task, SubTask
from planner.models import StudentAvailability, TimetableSlot
from tracker.models import StudySession, DistractionLog, StudyStreak
from quizzes.models import Flashcard, Quiz, Question, QuizAttempt
from analytics.models import Notification, AcademicGoal
from ai_assistant.models import AIRecommendation, ChatMessage
from planner.engine import generate_ai_study_schedule


class Command(BaseCommand):
    help = 'Seeds complete demonstration data for college project evaluation'

    def handle(self, *args, **kwargs):
        self.stdout.write("Initializing AI Student Study Planner demo data...")

        # 1. Create Superuser / Admin
        admin_user, created = User.objects.get_or_create(username='admin', defaults={'email': 'admin@university.edu', 'is_staff': True, 'is_superuser': True, 'first_name': 'System', 'last_name': 'Administrator'})
        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Created admin user: admin / admin123"))

        # 2. Create Student User
        student_user, created = User.objects.get_or_create(username='student', defaults={'email': 'alex.chen@university.edu', 'first_name': 'Alex', 'last_name': 'Chen'})
        student_user.set_password('password123')
        student_user.save()

        # Update profile
        profile, _ = StudentProfile.objects.get_or_create(user=student_user)
        profile.course_name = 'B.Tech Computer Science & Engineering'
        profile.institution = 'National Institute of Technology'
        profile.academic_year = '3'
        profile.semester = 6
        profile.target_gpa = 3.90
        profile.daily_study_goal_hours = 4.0
        profile.peak_productivity_time = 'morning'
        profile.learning_style = 'visual'
        profile.procrastination_tendency = 'medium'
        profile.bio = 'Junior CS major preparing for placement interviews and semester finals.'
        profile.save()

        # Update Streak
        streak, _ = StudyStreak.objects.get_or_create(user=student_user)
        streak.current_streak = 5
        streak.longest_streak = 14
        streak.last_study_date = timezone.localdate()
        streak.total_minutes_studied = 1840 # ~30.6 hours
        streak.save()

        self.stdout.write(self.style.SUCCESS("Created demo student profile: student / password123"))

        # 3. Create Academic Subjects
        today = timezone.localdate()

        sub_data = [
            {
                'name': 'Data Structures & Algorithms',
                'code': 'CS201',
                'credit_hours': 4,
                'difficulty': 5,
                'importance': 5,
                'exam_date': today + datetime.timedelta(days=12),
                'color': '#4F46E5', # Indigo
                'target_grade': 'A+',
                'chapters': [
                    {
                        'title': 'Advanced Graph Algorithms',
                        'topics': [
                            ('Dijkstra & Bellman-Ford Shortest Paths', 60, 85, True),
                            ('Floyd-Warshall All-Pairs Algorithm', 45, 60, False),
                            ('Maximum Bipartite Matching (Hopcroft-Karp)', 75, 40, False),
                        ]
                    },
                    {
                        'title': 'Dynamic Programming & Memoization',
                        'topics': [
                            ('0/1 Knapsack Problem and State Space', 50, 90, True),
                            ('Longest Common Subsequence & Edit Distance', 60, 70, True),
                            ('Matrix Chain Multiplication & Optimal BST', 90, 30, False),
                        ]
                    }
                ]
            },
            {
                'name': 'Operating Systems Architecture',
                'code': 'CS301',
                'credit_hours': 4,
                'difficulty': 4,
                'importance': 4,
                'exam_date': today + datetime.timedelta(days=18),
                'color': '#0284C7', # Sky Blue
                'target_grade': 'A',
                'chapters': [
                    {
                        'title': 'Concurrency & Synchronization',
                        'topics': [
                            ('Race Conditions and Critical Section Problem', 45, 95, True),
                            ('Counting Semaphores and Mutex Locks', 50, 80, True),
                            ('Deadlock Detection and Bankers Algorithm', 60, 50, False),
                        ]
                    },
                    {
                        'title': 'Virtual Memory Management',
                        'topics': [
                            ('Paging, TLB Translation, and Page Faults', 60, 65, False),
                            ('Page Replacement Algorithms (LRU, FIFO, Optimal)', 45, 75, True),
                        ]
                    }
                ]
            },
            {
                'name': 'Database Management Systems',
                'code': 'CS204',
                'credit_hours': 3,
                'difficulty': 3,
                'importance': 4,
                'exam_date': today + datetime.timedelta(days=24),
                'color': '#0D9488', # Teal
                'target_grade': 'A',
                'chapters': [
                    {
                        'title': 'Relational Schema Design & Normalization',
                        'topics': [
                            ('Functional Dependencies & Armstrong Axioms', 40, 90, True),
                            ('3NF vs BCNF Decomposition Algorithms', 55, 70, True),
                        ]
                    },
                    {
                        'title': 'Transaction Processing & ACID Properties',
                        'topics': [
                            ('Two-Phase Locking (2PL) Protocol', 50, 60, False),
                            ('Write-Ahead Logging (WAL) and Recovery', 45, 35, False),
                        ]
                    }
                ]
            },
            {
                'name': 'Computer Networks & Protocols',
                'code': 'CS305',
                'credit_hours': 3,
                'difficulty': 3,
                'importance': 3,
                'exam_date': today + datetime.timedelta(days=32),
                'color': '#D97706', # Amber
                'target_grade': 'A-',
                'chapters': [
                    {
                        'title': 'Transport Layer Architecture',
                        'topics': [
                            ('TCP 3-Way Handshake and Connection Teardown', 45, 90, True),
                            ('TCP Congestion Control (Tahoe, Reno, CUBIC)', 60, 55, False),
                        ]
                    }
                ]
            }
        ]

        created_subjects = []
        for s_info in sub_data:
            subject, _ = Subject.objects.get_or_create(
                user=student_user,
                code=s_info['code'],
                defaults={
                    'name': s_info['name'],
                    'credit_hours': s_info['credit_hours'],
                    'difficulty': s_info['difficulty'],
                    'importance': s_info['importance'],
                    'exam_date': s_info['exam_date'],
                    'color': s_info['color'],
                    'target_grade': s_info['target_grade'],
                    'description': f"Core curriculum course for {s_info['name']}."
                }
            )
            created_subjects.append(subject)

            # Chapters & topics
            for ch_idx, ch_info in enumerate(s_info['chapters'], 1):
                chapter, _ = Chapter.objects.get_or_create(
                    subject=subject,
                    title=ch_info['title'],
                    defaults={'order': ch_idx}
                )
                for t_name, est_min, mastery, is_comp in ch_info['topics']:
                    Topic.objects.get_or_create(
                        chapter=chapter,
                        title=t_name,
                        defaults={
                            'estimated_minutes': est_min,
                            'mastery_level': mastery,
                            'is_completed': is_comp,
                            'notes': f'Key formulas, invariants, and edge cases for {t_name}.'
                        }
                    )

        self.stdout.write(self.style.SUCCESS(f"Seeded {len(created_subjects)} subjects with full hierarchical syllabi."))

        # 4. Create Weekly Availability Slots
        # Weekdays: Morning (08:30-10:30) & Evening (18:00-20:00)
        # Weekends: Morning (09:00-11:30) & Afternoon (14:30-17:00)
        StudentAvailability.objects.filter(user=student_user).delete()
        for day in range(7):
            if day < 5:
                StudentAvailability.objects.create(
                    user=student_user, day_of_week=day,
                    start_time=datetime.time(8, 30), end_time=datetime.time(10, 30),
                    label='Morning High-Focus Window'
                )
                StudentAvailability.objects.create(
                    user=student_user, day_of_week=day,
                    start_time=datetime.time(18, 0), end_time=datetime.time(20, 0),
                    label='Evening Review Session'
                )
            else:
                StudentAvailability.objects.create(
                    user=student_user, day_of_week=day,
                    start_time=datetime.time(9, 0), end_time=datetime.time(11, 30),
                    label='Weekend Deep Work Sprint'
                )
                StudentAvailability.objects.create(
                    user=student_user, day_of_week=day,
                    start_time=datetime.time(15, 0), end_time=datetime.time(17, 30),
                    label='Weekend Practice & Quizzing'
                )

        # 5. Run AI Schedule Generation
        sched_res = generate_ai_study_schedule(student_user)
        self.stdout.write(self.style.SUCCESS(f"AI Schedule Engine: {sched_res.get('message')}"))

        # Mark 2 past slots as completed for realism
        past_slots = TimetableSlot.objects.filter(user=student_user)[:2]
        for ps in past_slots:
            ps.status = 'completed'
            ps.save()

        # 6. Create Academic Tasks & Assignments
        Task.objects.filter(user=student_user).delete()
        t1 = Task.objects.create(
            user=student_user,
            subject=created_subjects[0],
            title='Implement Hopcroft-Karp Bipartite Matching Algorithm',
            description='Write clean C++/Python implementation with O(E sqrt(V)) complexity proofs.',
            task_type='assignment',
            priority='urgent',
            is_urgent=True,
            is_important=True,
            due_date=timezone.now() + datetime.timedelta(days=2),
            estimated_minutes=90,
            status='in_progress'
        )
        SubTask.objects.create(task=t1, title='Construct residual graph BFS logic', is_completed=True)
        SubTask.objects.create(task=t1, title='Implement DFS augmenting path finder', is_completed=False)
        SubTask.objects.create(task=t1, title='Run unit test benchmarks', is_completed=False)

        t2 = Task.objects.create(
            user=student_user,
            subject=created_subjects[1],
            title='Deadlock Banker\'s Algorithm Simulation Lab',
            description='Build resource allocation matrix simulation with safety state checks.',
            task_type='lab_report',
            priority='high',
            is_urgent=True,
            is_important=True,
            due_date=timezone.now() + datetime.timedelta(days=3),
            estimated_minutes=60,
            status='todo'
        )

        Task.objects.create(
            user=student_user,
            subject=created_subjects[2],
            title='BCNF Decomposition & Dependency Preservation Problem Set',
            description='Analyze relational schema schemas and decompose into Boyce-Codd Normal Form.',
            task_type='assignment',
            priority='medium',
            is_urgent=False,
            is_important=True,
            due_date=timezone.now() + datetime.timedelta(days=7),
            estimated_minutes=75,
            status='todo'
        )

        Task.objects.create(
            user=student_user,
            subject=created_subjects[3],
            title='Wireshark Packet Trace & TCP Handshake Analysis',
            description='Capture real TCP packets and document SYN, SYN-ACK, ACK flags and sequence numbers.',
            task_type='project',
            priority='medium',
            is_urgent=False,
            is_important=False,
            due_date=timezone.now() + datetime.timedelta(days=10),
            estimated_minutes=45,
            status='completed',
            completed_at=timezone.now() - datetime.timedelta(days=1)
        )

        # 7. Create Study Sessions & Distraction Logs
        StudySession.objects.filter(user=student_user).delete()
        s1 = StudySession.objects.create(
            user=student_user,
            subject=created_subjects[0],
            start_time=timezone.now() - datetime.timedelta(hours=26),
            end_time=timezone.now() - datetime.timedelta(hours=25),
            duration_minutes=60,
            planned_minutes=60,
            productivity_rating=5,
            distraction_count=1,
            notes='Deep focus session: Completed Dijkstra proof and priority queue implementation.'
        )
        DistractionLog.objects.create(study_session=s1, category='phone_call', note='Call from roommate about group study.')

        s2 = StudySession.objects.create(
            user=student_user,
            subject=created_subjects[1],
            start_time=timezone.now() - datetime.timedelta(hours=4),
            end_time=timezone.now() - datetime.timedelta(hours=3, minutes=35),
            duration_minutes=25,
            planned_minutes=25,
            productivity_rating=4,
            distraction_count=2,
            notes='Pomodoro sprint on Semaphores and Mutex Locks.'
        )
        DistractionLog.objects.create(study_session=s2, category='social_media', note='Checked Instagram reel notifications.')
        DistractionLog.objects.create(study_session=s2, category='hunger', note='Went to kitchen for water.')

        # 8. Create Spaced Repetition Flashcards
        Flashcard.objects.filter(user=student_user).delete()
        Flashcard.objects.create(
            user=student_user,
            subject=created_subjects[0],
            front_prompt='What is the time complexity of Bellman-Ford algorithm and how does it detect negative cycles?',
            back_answer='Time Complexity: O(V * E). It runs relaxation V-1 times. If an edge can still be relaxed on the V-th iteration, a negative-weight cycle is reachable from the source.',
            interval_days=3,
            repetitions=2,
            next_review_date=today
        )
        Flashcard.objects.create(
            user=student_user,
            subject=created_subjects[1],
            front_prompt='What are the 4 Coffman conditions required for Deadlock to occur?',
            back_answer='1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait',
            interval_days=1,
            repetitions=0,
            next_review_date=today
        )
        Flashcard.objects.create(
            user=student_user,
            subject=created_subjects[2],
            front_prompt='Differentiate between 3NF and BCNF with respect to functional dependency X -> Y.',
            back_answer='In BCNF, for every non-trivial FD X -> Y, X MUST be a superkey.\nIn 3NF, X can be a superkey OR Y can be a prime attribute (part of any candidate key).',
            interval_days=7,
            repetitions=3,
            next_review_date=today + datetime.timedelta(days=4)
        )

        # 9. Create Practice Quizzes & Questions
        Quiz.objects.filter(subject__in=created_subjects).delete()
        q1 = Quiz.objects.create(
            subject=created_subjects[0],
            title='DSA Mastery: Graph Algorithms & Dynamic Programming',
            description='Test your mastery of shortest paths, minimum spanning trees, and DP invariants.',
            time_limit_minutes=10
        )
        Question.objects.create(
            quiz=q1,
            prompt='Which algorithm is preferred to find the shortest path in a graph with non-negative edge weights?',
            option_a='Bellman-Ford Algorithm',
            option_b='Dijkstra\'s Algorithm with Fibonacci Heap',
            option_c='Floyd-Warshall Algorithm',
            option_d='Depth First Search (DFS)',
            correct_option='B',
            explanation='Dijkstra algorithm runs in O(E + V log V) with a Fibonacci heap and is optimal for graphs without negative weights.'
        )
        Question.objects.create(
            quiz=q1,
            prompt='What is the optimal substructure condition in Dynamic Programming?',
            option_a='The problem can be divided into non-overlapping subproblems.',
            option_b='The optimal solution to the problem incorporates optimal solutions to related subproblems.',
            option_c='The solution requires exponential backtracking.',
            option_d='The problem exhibits greedy choice property without backtracking.',
            correct_option='B',
            explanation='Optimal substructure means an optimal solution to the overall problem contains optimal solutions to its constituent subproblems.'
        )

        q2 = Quiz.objects.create(
            subject=created_subjects[1],
            title='OS Concurrency & Virtual Memory Checkpoint',
            description='Practice critical section problems, TLB page translation, and page replacement.',
            time_limit_minutes=8
        )
        Question.objects.create(
            quiz=q2,
            prompt='What is Belady\'s Anomaly in operating systems page replacement?',
            option_a='Increasing page frames leads to more page faults under FIFO.',
            option_b='LRU takes exponential time under heavy thrashing.',
            option_c='Virtual memory space exceeds physical memory capacity.',
            option_d='Deadlock occurs due to circular page requests.',
            correct_option='A',
            explanation='Beladys anomaly is the phenomenon where allocating more page frames increases the number of page faults for certain access sequences, primarily observed in FIFO.'
        )

        # Sample attempt
        QuizAttempt.objects.create(
            user=student_user,
            quiz=q1,
            score=2,
            total_questions=2,
            percentage=100.0
        )

        # 10. Create Academic Notifications
        Notification.objects.filter(user=student_user).delete()
        Notification.objects.create(
            user=student_user,
            title='Upcoming Assignment Deadline',
            message='Hopcroft-Karp implementation is due in 48 hours. Estimated completion: 90 mins.',
            notification_type='deadline',
            link='/tasks/'
        )
        Notification.objects.create(
            user=student_user,
            title='5-Day Consistency Streak!',
            message='Congratulations! You have maintained an active study habit for 5 consecutive days.',
            notification_type='streak_alert',
            link='/dashboard/'
        )
        Notification.objects.create(
            user=student_user,
            title='AI Schedule Optimization Complete',
            message='Your weekly timetable has been calibrated for peak morning productivity.',
            notification_type='schedule_alert',
            link='/planner/'
        )

        # 11. Initial AI Chat Message
        ChatMessage.objects.filter(user=student_user).delete()
        ChatMessage.objects.create(
            user=student_user,
            sender='ai',
            message="Hello Alex! I am your AI Academic Advisor. I've analyzed your upcoming CS201 and CS301 exams and configured your weekly timetable around your peak morning focus windows. How can I help you excel today?"
        )

        self.stdout.write(self.style.SUCCESS("All 8 modules seeded successfully with rich demo data!"))
