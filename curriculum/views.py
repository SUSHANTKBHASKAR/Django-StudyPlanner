from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.utils import timezone
from .models import Subject, Chapter, Topic
from .forms import SubjectForm, ChapterForm, TopicForm


@login_required
def subject_list_view(request):
    subjects = Subject.objects.filter(user=request.user)
    # Sort subjects by AI priority score descending
    sorted_subjects = sorted(subjects, key=lambda s: s.ai_priority_score, reverse=True)
    
    total_subjects = subjects.count()
    total_topics = Topic.objects.filter(chapter__subject__user=request.user).count()
    completed_topics = Topic.objects.filter(chapter__subject__user=request.user, is_completed=True).count()
    overall_progress = round((completed_topics / total_topics * 100)) if total_topics > 0 else 0

    context = {
        'subjects': sorted_subjects,
        'total_subjects': total_subjects,
        'total_topics': total_topics,
        'completed_topics': completed_topics,
        'overall_progress': overall_progress,
    }
    return render(request, 'curriculum/subject_list.html', context)


@login_required
def subject_detail_view(request, subject_id):
    subject = get_object_or_404(Subject, id=subject_id, user=request.user)
    chapters = subject.chapters.prefetch_related('topics').all()
    chapter_form = ChapterForm()
    topic_form = TopicForm()

    context = {
        'subject': subject,
        'chapters': chapters,
        'chapter_form': chapter_form,
        'topic_form': topic_form,
    }
    return render(request, 'curriculum/subject_detail.html', context)


@login_required
def subject_create_view(request):
    if request.method == 'POST':
        form = SubjectForm(request.POST)
        if form.is_valid():
            subject = form.save(commit=False)
            subject.user = request.user
            subject.save()
            messages.success(request, f"Subject '{subject.name}' added successfully with AI priority scoring enabled!")
            return redirect('curriculum:subject_detail', subject_id=subject.id)
    else:
        form = SubjectForm()
    return render(request, 'curriculum/subject_form.html', {'form': form, 'title': 'Add New Subject'})


@login_required
def subject_edit_view(request, subject_id):
    subject = get_object_or_404(Subject, id=subject_id, user=request.user)
    if request.method == 'POST':
        form = SubjectForm(request.POST, instance=subject)
        if form.is_valid():
            form.save()
            messages.success(request, f"Subject '{subject.name}' updated successfully.")
            return redirect('curriculum:subject_detail', subject_id=subject.id)
    else:
        form = SubjectForm(instance=subject)
    return render(request, 'curriculum/subject_form.html', {'form': form, 'title': f'Edit {subject.code}', 'subject': subject})


@login_required
def subject_delete_view(request, subject_id):
    subject = get_object_or_404(Subject, id=subject_id, user=request.user)
    if request.method == 'POST':
        name = subject.name
        subject.delete()
        messages.info(request, f"Subject '{name}' has been removed.")
        return redirect('curriculum:subject_list')
    return render(request, 'curriculum/subject_confirm_delete.html', {'subject': subject})


@login_required
def chapter_create_view(request, subject_id):
    subject = get_object_or_404(Subject, id=subject_id, user=request.user)
    if request.method == 'POST':
        form = ChapterForm(request.POST)
        if form.is_valid():
            chapter = form.save(commit=False)
            chapter.subject = subject
            chapter.save()
            messages.success(request, f"Module '{chapter.title}' created.")
    return redirect('curriculum:subject_detail', subject_id=subject.id)


@login_required
def chapter_delete_view(request, chapter_id):
    chapter = get_object_or_404(Chapter, id=chapter_id, subject__user=request.user)
    subject_id = chapter.subject.id
    if request.method == 'POST':
        title = chapter.title
        chapter.delete()
        messages.info(request, f"Chapter '{title}' has been removed.")
    return redirect('curriculum:subject_detail', subject_id=subject_id)


@login_required
def topic_create_view(request, chapter_id):
    chapter = get_object_or_404(Chapter, id=chapter_id, subject__user=request.user)
    if request.method == 'POST':
        form = TopicForm(request.POST)
        if form.is_valid():
            topic = form.save(commit=False)
            topic.chapter = chapter
            topic.save()
            messages.success(request, f"Topic '{topic.title}' added to syllabus.")
    return redirect('curriculum:subject_detail', subject_id=chapter.subject.id)


@login_required
def topic_delete_view(request, topic_id):
    topic = get_object_or_404(Topic, id=topic_id)
    subject = topic.subject or (topic.chapter.subject if topic.chapter else None)
    if subject and subject.user != request.user:
        messages.error(request, "Permission denied.")
        return redirect('curriculum:subject_list')
    subject_id = subject.id if subject else None
    if request.method == 'POST':
        title = topic.title
        topic.delete()
        messages.info(request, f"Topic '{title}' has been removed.")
    if subject_id:
        return redirect('curriculum:subject_detail', subject_id=subject_id)
    return redirect('curriculum:subject_list')


@login_required
def topic_toggle_status_view(request, topic_id):
    topic = get_object_or_404(Topic, id=topic_id, chapter__subject__user=request.user)
    topic.is_completed = not topic.is_completed
    if topic.is_completed:
        topic.last_studied_at = timezone.now()
        if topic.mastery_level < 60:
            topic.mastery_level = 75
    topic.save()

    if request.headers.get('x-requested-with') == 'XMLHttpRequest':
        return JsonResponse({
            'success': True,
            'is_completed': topic.is_completed,
            'topic_id': topic.id,
            'chapter_progress': topic.chapter.progress_percentage,
            'subject_progress': topic.chapter.subject.progress_percentage,
        })
    return redirect('curriculum:subject_detail', subject_id=topic.chapter.subject.id)


@login_required
def topic_update_mastery_view(request, topic_id):
    if request.method == 'POST':
        topic = get_object_or_404(Topic, id=topic_id, chapter__subject__user=request.user)
        try:
            level = int(request.POST.get('mastery_level', topic.mastery_level))
            topic.mastery_level = max(0, min(100, level))
            topic.last_studied_at = timezone.now()
            if topic.mastery_level >= 80:
                topic.is_completed = True
            topic.save()
            return JsonResponse({'success': True, 'mastery_level': topic.mastery_level})
        except ValueError:
            return JsonResponse({'success': False, 'error': 'Invalid mastery value'}, status=400)
    return JsonResponse({'error': 'POST required'}, status=405)
