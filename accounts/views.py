from django.shortcuts import render, redirect
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .forms import StudentRegistrationForm, StudentProfileForm, UserUpdateForm
from .models import StudentProfile


def register_view(request):
    if request.user.is_authenticated:
        return redirect('/app')

    if request.method == 'POST':
        form = StudentRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_password(form.cleaned_data['password'])
            user.save()
            # StudentProfile is auto-created by signal
            login(request, user)
            messages.success(request, f"Welcome to StudyAI, {user.first_name or user.username}! Let's set up your academic profile.")
            return redirect('accounts:onboarding')
        else:
            messages.error(request, "Please correct the errors below.")
    else:
        form = StudentRegistrationForm()

    return render(request, 'accounts/register.html', {'form': form})


def login_view(request):
    if request.user.is_authenticated:
        return redirect('/app')

    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            messages.success(request, f"Welcome back, {user.first_name or user.username}!")
            next_url = request.GET.get('next') or request.POST.get('next')
            if next_url and next_url != 'analytics:dashboard':
                return redirect(next_url)
            return redirect('/app')
        else:
            messages.error(request, "Invalid username or password.")
    else:
        form = AuthenticationForm()

    return render(request, 'accounts/login.html', {'form': form})


def logout_view(request):
    logout(request)
    messages.info(request, "You have been securely logged out.")
    return redirect('/')


@login_required
def profile_view(request):
    profile, created = StudentProfile.objects.get_or_create(user=request.user)

    # Auto-reflect college/university, semester, and course from student's syllabus subjects if not manually customized
    updated_fields = []
    if not profile.institution:
        subj_uni = request.user.subjects.exclude(university='').first()
        if subj_uni and subj_uni.university:
            profile.institution = subj_uni.university
            updated_fields.append('institution')

    if not profile.semester:
        subj_sem = request.user.subjects.exclude(semester__isnull=True).first()
        if subj_sem and subj_sem.semester:
            profile.semester = subj_sem.semester
            updated_fields.append('semester')

    if not profile.course_name:
        subj_course = request.user.subjects.first()
        if subj_course and subj_course.name:
            profile.course_name = subj_course.name
            updated_fields.append('course_name')

    if updated_fields:
        profile.save(update_fields=updated_fields)

    if request.method == 'POST':
        u_form = UserUpdateForm(request.POST, instance=request.user)
        p_form = StudentProfileForm(request.POST, instance=profile)

        if u_form.is_valid() and p_form.is_valid():
            u_form.save()
            p_form.save()
            messages.success(request, "Your profile and academic preferences have been updated successfully!")
            return redirect('accounts:profile')
    else:
        u_form = UserUpdateForm(instance=request.user)
        p_form = StudentProfileForm(instance=profile)

    context = {
        'u_form': u_form,
        'p_form': p_form,
        'profile': profile,
    }
    return render(request, 'accounts/profile.html', context)


@login_required
def onboarding_view(request):
    profile, created = StudentProfile.objects.get_or_create(user=request.user)

    if request.method == 'POST':
        p_form = StudentProfileForm(request.POST, instance=profile)
        if p_form.is_valid():
            p_form.save()
            messages.success(request, "Personalized setup complete! Welcome to your StudyAI workspace.")
            return redirect('/app')
    else:
        p_form = StudentProfileForm(instance=profile)

    return render(request, 'accounts/onboarding.html', {'p_form': p_form, 'profile': profile})
