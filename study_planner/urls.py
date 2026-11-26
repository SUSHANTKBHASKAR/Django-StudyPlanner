import os
from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.shortcuts import render, redirect
from django.http import HttpResponse
from django.contrib.auth.decorators import login_required
from accounts import views as accounts_views


def react_app_view(request):
    # Render built React SPA from static/react/index.html
    react_index = settings.BASE_DIR / 'static' / 'react' / 'index.html'
    if react_index.exists():
        with open(react_index, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read())
    dist_index = settings.BASE_DIR / 'frontend' / 'dist' / 'index.html'
    if dist_index.exists():
        with open(dist_index, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read())
    return render(request, 'react_app.html')


def public_landing_view(request):
    """
    Public landing page on root URL '/'.
    If authenticated, redirect to /app.
    """
    if request.user.is_authenticated:
        return redirect('/app')
    return react_app_view(request)


def auth_page_view(request):
    """
    Public Authentication Pages (/login, /register, /forgot-password, /reset-password).
    If user is already authenticated, redirect to /app.
    """
    if request.user.is_authenticated:
        return redirect('/app')
    return react_app_view(request)


@login_required(login_url='/login/')
def app_view(request, subpath=''):
    """
    Protected application dashboard at '/app'.
    Unauthenticated visitors are redirected to /login/?next=/app.
    """
    return react_app_view(request)


urlpatterns = [
    path('admin/', admin.site.urls),

    # 1. Public Landing Page at root '/'
    path('', public_landing_view, name='home'),

    # 2. Main Authenticated Dashboard at '/app' (Protected)
    path('app', app_view, name='study_app_no_slash'),
    path('app/', app_view, name='study_app'),
    re_path(r'^app/.*$', app_view, name='study_app_catchall'),

    # 3. Direct Login / Register / Password Reset Routes (Split-Screen React Auth)
    path('login', auth_page_view, name='login_no_slash'),
    path('login/', auth_page_view, name='login'),
    path('register', auth_page_view, name='register_no_slash'),
    path('register/', auth_page_view, name='register'),
    path('forgot-password', auth_page_view, name='forgot_password_no_slash'),
    path('forgot-password/', auth_page_view, name='forgot_password'),
    path('reset-password', auth_page_view, name='reset_password_no_slash'),
    path('reset-password/', auth_page_view, name='reset_password'),
    re_path(r'^reset-password/.*$', auth_page_view, name='reset_password_token'),
    path('logout/', accounts_views.logout_view, name='logout'),
    path('logout', accounts_views.logout_view),

    # 4. App Modules and APIs
    path('react/', react_app_view, name='react_app'),
    path('api/', include('api.urls')),
    path('accounts/', include('accounts.urls')),
    path('curriculum/', include('curriculum.urls')),
    path('planner/', include('planner.urls')),
    path('tasks/', include('tasks.urls')),
    path('tracker/', include('tracker.urls')),
    path('ai/', include('ai_assistant.urls')),
    path('quizzes/', include('quizzes.urls')),
    path('dashboard/', include('analytics.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
