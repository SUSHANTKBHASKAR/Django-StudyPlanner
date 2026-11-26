from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.utils import timezone
from .models import Task, SubTask
from .forms import TaskForm


@login_required
def task_list_view(request):
    tasks = Task.objects.filter(user=request.user).select_related('subject')

    # Kanban columns
    todo_tasks = tasks.filter(status='todo')
    in_progress_tasks = tasks.filter(status='in_progress')
    completed_tasks = tasks.filter(status='completed')

    # Metrics
    total_tasks = tasks.count()
    completed_count = completed_tasks.count()
    overdue_count = sum(1 for t in tasks if t.is_overdue)
    completion_rate = round((completed_count / total_tasks * 100)) if total_tasks > 0 else 0

    context = {
        'tasks': tasks,
        'todo_tasks': todo_tasks,
        'in_progress_tasks': in_progress_tasks,
        'completed_tasks': completed_tasks,
        'total_tasks': total_tasks,
        'completed_count': completed_count,
        'overdue_count': overdue_count,
        'completion_rate': completion_rate,
        'form': TaskForm(user=request.user),
    }
    return render(request, 'tasks/task_list.html', context)


@login_required
def eisenhower_matrix_view(request):
    tasks = Task.objects.filter(user=request.user, status__in=['todo', 'in_progress']).select_related('subject')

    # 4 Quadrants
    q1_do_first = [t for t in tasks if t.is_important and t.is_urgent]
    q2_schedule = [t for t in tasks if t.is_important and not t.is_urgent]
    q3_delegate = [t for t in tasks if not t.is_important and t.is_urgent]
    q4_eliminate = [t for t in tasks if not t.is_important and not t.is_urgent]

    context = {
        'q1_do_first': q1_do_first,
        'q2_schedule': q2_schedule,
        'q3_delegate': q3_delegate,
        'q4_eliminate': q4_eliminate,
        'total_pending': tasks.count(),
    }
    return render(request, 'tasks/eisenhower_matrix.html', context)


@login_required
def task_create_view(request):
    if request.method == 'POST':
        form = TaskForm(request.POST, user=request.user)
        if form.is_valid():
            task = form.save(commit=False)
            task.user = request.user
            task.save()
            messages.success(request, f"Task '{task.title}' added to your academic backlog.")
            return redirect('tasks:task_list')
    else:
        form = TaskForm(user=request.user)
    return render(request, 'tasks/task_form.html', {'form': form, 'title': 'Create Academic Task'})


@login_required
def task_edit_view(request, task_id):
    task = get_object_or_404(Task, id=task_id, user=request.user)
    if request.method == 'POST':
        form = TaskForm(request.POST, instance=task, user=request.user)
        if form.is_valid():
            t = form.save(commit=False)
            if t.status == 'completed' and not t.completed_at:
                t.completed_at = timezone.now()
            elif t.status != 'completed':
                t.completed_at = None
            t.save()
            messages.success(request, f"Task '{task.title}' updated successfully.")
            return redirect('tasks:task_list')
    else:
        form = TaskForm(instance=task, user=request.user)
    return render(request, 'tasks/task_form.html', {'form': form, 'title': f'Edit {task.title}', 'task': task})


@login_required
def task_delete_view(request, task_id):
    task = get_object_or_404(Task, id=task_id, user=request.user)
    if request.method == 'POST':
        title = task.title
        task.delete()
        messages.info(request, f"Task '{title}' has been deleted.")
        return redirect('tasks:task_list')
    return render(request, 'tasks/task_confirm_delete.html', {'task': task})


@login_required
def task_update_status_view(request, task_id):
    if request.method == 'POST':
        task = get_object_or_404(Task, id=task_id, user=request.user)
        new_status = request.POST.get('status')
        if new_status in ['todo', 'in_progress', 'completed']:
            task.status = new_status
            if new_status == 'completed':
                task.completed_at = timezone.now()
            else:
                task.completed_at = None
            task.save()
            return JsonResponse({'success': True, 'new_status': task.status, 'status_display': task.get_status_display()})
    return JsonResponse({'error': 'Invalid request'}, status=400)


@login_required
def subtask_toggle_view(request, subtask_id):
    subtask = get_object_or_404(SubTask, id=subtask_id, task__user=request.user)
    subtask.is_completed = not subtask.is_completed
    subtask.save()
    return JsonResponse({'success': True, 'is_completed': subtask.is_completed})
