import json
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.utils import timezone
from .models import Flashcard, Quiz, Question, QuizAttempt
from .forms import FlashcardForm
from curriculum.models import Subject


@login_required
def revision_dashboard_view(request):
    today = timezone.localdate()
    all_cards = Flashcard.objects.filter(user=request.user)
    due_cards = all_cards.filter(next_review_date__lte=today)

    user_subjects = Subject.objects.filter(user=request.user)
    quizzes = Quiz.objects.filter(subject__in=user_subjects).prefetch_related('questions')
    attempts = QuizAttempt.objects.filter(user=request.user)[:10]

    context = {
        'total_cards': all_cards.count(),
        'due_cards_count': due_cards.count(),
        'quizzes': quizzes,
        'attempts': attempts,
    }
    return render(request, 'quizzes/dashboard.html', context)


@login_required
def flashcard_study_view(request):
    today = timezone.localdate()
    subject_id = request.GET.get('subject')

    cards = Flashcard.objects.filter(user=request.user, next_review_date__lte=today)
    if subject_id:
        cards = cards.filter(subject_id=subject_id)

    total_due = cards.count()

    context = {
        'cards': cards,
        'total_due': total_due,
        'subjects': Subject.objects.filter(user=request.user),
    }
    return render(request, 'quizzes/flashcard_study.html', context)


@login_required
def flashcard_review_ajax(request, card_id):
    if request.method == 'POST':
        card = get_object_or_404(Flashcard, id=card_id, user=request.user)
        try:
            data = json.loads(request.body)
            rating = int(data.get('rating', 3)) # 1: Again, 2: Hard, 3: Good, 4: Easy
            card.process_review(rating)
            return JsonResponse({
                'success': True,
                'card_id': card.id,
                'next_review': card.next_review_date.strftime('%b %d, %Y'),
                'interval_days': card.interval_days
            })
        except Exception as e:
            return JsonResponse({'success': False, 'error': str(e)}, status=400)
    return JsonResponse({'error': 'POST required'}, status=405)


@login_required
def flashcard_manage_view(request):
    cards = Flashcard.objects.filter(user=request.user).select_related('subject', 'topic')
    form = FlashcardForm(user=request.user)

    if request.method == 'POST':
        form = FlashcardForm(request.POST, user=request.user)
        if form.is_valid():
            card = form.save(commit=False)
            card.user = request.user
            card.save()
            messages.success(request, "Flashcard added to your Spaced Repetition deck.")
            return redirect('quizzes:flashcard_manage')

    return render(request, 'quizzes/flashcard_manage.html', {'cards': cards, 'form': form})


@login_required
def flashcard_delete_view(request, card_id):
    card = get_object_or_404(Flashcard, id=card_id, user=request.user)
    if request.method == 'POST':
        card.delete()
        messages.info(request, "Flashcard deleted.")
    return redirect('quizzes:flashcard_manage')


@login_required
def quiz_take_view(request, quiz_id):
    quiz = get_object_or_404(Quiz, id=quiz_id)
    questions = quiz.questions.all()

    if request.method == 'POST':
        score = 0
        total = questions.count()
        detailed_results = []

        for q in questions:
            user_choice = request.POST.get(f'question_{q.id}')
            is_correct = (user_choice == q.correct_option)
            if is_correct:
                score += 1
            detailed_results.append({
                'question': q,
                'user_choice': user_choice,
                'is_correct': is_correct,
            })

        percentage = round((score / total) * 100, 1) if total > 0 else 0.0

        # Save attempt
        attempt = QuizAttempt.objects.create(
            user=request.user,
            quiz=quiz,
            score=score,
            total_questions=total,
            percentage=percentage
        )

        context = {
            'quiz': quiz,
            'attempt': attempt,
            'detailed_results': detailed_results,
            'score': score,
            'total': total,
            'percentage': percentage,
        }
        return render(request, 'quizzes/quiz_result.html', context)

    return render(request, 'quizzes/quiz_take.html', {'quiz': quiz, 'questions': questions})
