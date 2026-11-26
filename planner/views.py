from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from .models import StudentAvailability, TimetableSlot, AdaptivePlanLog
from .forms import StudentAvailabilityForm, TimetableSlotForm
from .engine import generate_ai_study_schedule, adaptive_rebalance_schedule, ensure_default_availabilities


@login_required
def timetable_view(request):
    ensure_default_availabilities(request.user)
    
    # Days dictionary for weekly calendar rendering (0: Monday to 6: Sunday)
    day_names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    weekly_schedule = {day: [] for day in range(7)}

    slots = TimetableSlot.objects.filter(user=request.user).select_related('subject', 'topic').order_by('day_of_week', 'start_time')
    for slot in slots:
        weekly_schedule[slot.day_of_week].append(slot)

    # Grouped days for template display
    days_data = [{'day_num': day, 'day_name': day_names[day], 'slots': weekly_schedule[day]} for day in range(7)]

    adaptive_logs = AdaptivePlanLog.objects.filter(user=request.user)[:5]
    total_slots = slots.count()
    completed_slots = slots.filter(status='completed').count()
    completion_rate = round((completed_slots / total_slots) * 100) if total_slots > 0 else 0

    context = {
        'days_data': days_data,
        'adaptive_logs': adaptive_logs,
        'total_slots': total_slots,
        'completed_slots': completed_slots,
        'completion_rate': completion_rate,
    }
    return render(request, 'planner/timetable.html', context)


@login_required
def generate_schedule_action(request):
    if request.method == 'POST':
        result = generate_ai_study_schedule(request.user)
        if result['success']:
            messages.success(request, result['message'])
        else:
            messages.warning(request, result['message'])
    return redirect('planner:timetable')


@login_required
def adaptive_replan_action(request):
    if request.method == 'POST':
        result = adaptive_rebalance_schedule(request.user)
        if result['success']:
            messages.success(request, result['message'])
        else:
            messages.warning(request, result.get('message', 'Unable to execute adaptive rebalance.'))
    return redirect('planner:timetable')


@login_required
def slot_toggle_status_view(request, slot_id):
    slot = get_object_or_404(TimetableSlot, id=slot_id, user=request.user)
    
    # Cycle statuses or set completed
    if slot.status == 'scheduled':
        slot.status = 'completed'
        if slot.topic:
            slot.topic.is_completed = True
            slot.topic.save()
    elif slot.status == 'completed':
        slot.status = 'missed'
    else:
        slot.status = 'scheduled'
    slot.save()

    if request.headers.get('x-requested-with') == 'XMLHttpRequest':
        return JsonResponse({'success': True, 'new_status': slot.status, 'status_display': slot.get_status_display()})
    
    messages.info(request, f"Session marked as {slot.get_status_display()}.")
    return redirect('planner:timetable')


@login_required
def availability_list_view(request):
    ensure_default_availabilities(request.user)
    availabilities = StudentAvailability.objects.filter(user=request.user).order_by('day_of_week', 'start_time')
    form = StudentAvailabilityForm()

    if request.method == 'POST':
        form = StudentAvailabilityForm(request.POST)
        if form.is_valid():
            avail = form.save(commit=False)
            avail.user = request.user
            avail.save()
            messages.success(request, "Availability window added.")
            return redirect('planner:availability_list')

    return render(request, 'planner/availability_list.html', {'availabilities': availabilities, 'form': form})


@login_required
def availability_delete_view(request, avail_id):
    avail = get_object_or_404(StudentAvailability, id=avail_id, user=request.user)
    if request.method == 'POST':
        avail.delete()
        messages.info(request, "Availability slot removed.")
    return redirect('planner:availability_list')
