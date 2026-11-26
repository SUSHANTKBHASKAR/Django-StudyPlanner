import json
import logging
import uuid
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.contrib import messages
from .models import AIRecommendation, ChatMessage
from .advisor import generate_personalized_recommendations, get_ai_chat_response

logger = logging.getLogger(__name__)


@login_required
def advisor_dashboard_view(request):
    generate_personalized_recommendations(request.user)
    recommendations = AIRecommendation.objects.filter(user=request.user, is_dismissed=False)
    
    # Recent chat messages for this user
    chat_history = ChatMessage.objects.filter(user=request.user).order_by('created_at')[:20]

    context = {
        'recommendations': recommendations,
        'chat_history': chat_history,
    }
    return render(request, 'ai_assistant/advisor.html', context)


@login_required
def chat_view(request):
    session_id = request.GET.get('session_id')
    qs = ChatMessage.objects.filter(user=request.user)
    if session_id:
        qs = qs.filter(session_id=session_id)
    chat_history = qs.order_by('created_at')
    return render(request, 'ai_assistant/chat.html', {'chat_history': chat_history, 'session_id': session_id})


@login_required
def chat_send_ajax(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed. POST required.'}, status=405)

    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'error': 'Malformed JSON request.'}, status=400)
    except Exception as e:
        logger.warning("Error parsing request body in chat_send_ajax: %s", e)
        return JsonResponse({'error': 'Invalid request body.'}, status=400)

    if not isinstance(data, dict):
        return JsonResponse({'error': 'Request body must be a JSON object.'}, status=400)

    raw_message = data.get('message')
    if raw_message is None or not isinstance(raw_message, str):
        return JsonResponse({'error': 'Message field must be a non-empty string.'}, status=400)

    user_message = raw_message.strip()
    if not user_message:
        return JsonResponse({'error': 'Message cannot be empty.'}, status=400)

    # Validate and isolate session_id
    raw_session_id = data.get('session_id')
    if raw_session_id and isinstance(raw_session_id, str) and raw_session_id.strip():
        session_id = raw_session_id.strip()[:64]
    else:
        session_id = f"sess_{uuid.uuid4().hex[:12]}"

    # Prevent cross-user session pollution
    if ChatMessage.objects.filter(session_id=session_id).exclude(user=request.user).exists():
        session_id = f"sess_{uuid.uuid4().hex[:12]}"

    # Validate or compute session title
    raw_title = data.get('session_title')
    if raw_title and isinstance(raw_title, str) and raw_title.strip() and raw_title.strip() != 'New Chat':
        session_title = raw_title.strip()[:150]
    else:
        existing_msg = ChatMessage.objects.filter(user=request.user, session_id=session_id).exclude(session_title='New Chat').first()
        if existing_msg and existing_msg.session_title:
            session_title = existing_msg.session_title
        else:
            words = user_message.split()
            session_title = " ".join(words[:5])[:150] if words else 'New Chat'

    # Save user message before generating AI response
    user_msg = ChatMessage.objects.create(
        user=request.user,
        sender='user',
        message=user_message,
        session_id=session_id,
        session_title=session_title
    )

    # Generate AI response
    try:
        ai_reply = get_ai_chat_response(
            request.user, 
            user_message, 
            session_id=session_id, 
            current_msg_id=user_msg.id
        )
    except Exception as e:
        logger.exception("AI generation failure in chat_send_ajax: %s", e)
        # Keep user message in database so it is not lost
        return JsonResponse({
            'success': False,
            'error': 'Failed to generate AI response. Please try again.',
            'session_id': session_id,
            'user_message_id': user_msg.id
        }, status=502)

    # Check for provider quota/auth errors in returned response
    status_code = 200
    if "quota exceeded" in ai_reply.lower() or "429" in ai_reply:
        status_code = 429
    elif "unauthorized or invalid" in ai_reply.lower() or "401" in ai_reply or "403" in ai_reply:
        status_code = 502

    # Save AI response only upon successful generation
    ai_msg = ChatMessage.objects.create(
        user=request.user,
        sender='ai',
        message=ai_reply,
        session_id=session_id,
        session_title=session_title
    )

    return JsonResponse({
        'success': True,
        'session_id': session_id,
        'session_title': session_title,
        'user_message_id': user_msg.id,
        'user_message': user_msg.message,
        'ai_message_id': ai_msg.id,
        'ai_reply': ai_msg.message,
        'timestamp': ai_msg.created_at.strftime('%H:%M') if ai_msg.created_at else ''
    }, status=status_code)


@login_required
def dismiss_recommendation_view(request, rec_id):
    rec = get_object_or_404(AIRecommendation, id=rec_id, user=request.user)
    rec.is_dismissed = True
    rec.save()
    messages.info(request, "Recommendation dismissed.")
    return redirect('ai_assistant:advisor')
