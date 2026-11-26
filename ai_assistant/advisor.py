"""
AI Pedagogical & General Knowledge Assistant Engine.
Supports Google Gemini Live API, OpenAI API, and an offline educational knowledge system.
"""

import os
import json
import re
import urllib.request
import urllib.error
import logging
from pathlib import Path
from django.conf import settings
from django.utils import timezone
from .models import AIRecommendation
from curriculum.models import Subject, Topic
from tasks.models import Task
from tracker.models import StudySession, StudyStreak

logger = logging.getLogger(__name__)


def generate_personalized_recommendations(user):
    """
    AI Pedagogical Strategy Generator:
    Analyzes student learning style, cognitive load, syllabus gaps, upcoming exams,
    and distraction patterns to produce personalized recommendations.
    Preserves user dismissals and avoids duplicate regeneration.
    """
    profile = getattr(user, 'profile', None)
    learning_style = profile.learning_style if profile else 'visual'
    procrastination = profile.procrastination_tendency if profile else 'medium'
    peak_time = profile.peak_productivity_time if profile else 'morning'

    # Do NOT delete dismissed recommendations: keep dismissal history intact
    created_recs = []

    def ensure_rec(title, content, category, priority, action_url, action_label):
        # If this recommendation exists for the user (active or dismissed), do not recreate it
        if AIRecommendation.objects.filter(user=user, title=title).exists():
            return None
        return AIRecommendation.objects.create(
            user=user,
            title=title,
            content=content,
            category=category,
            priority=priority,
            action_url=action_url,
            action_label=action_label,
            is_dismissed=False
        )

    # 1. Procrastination & Focus Strategy
    if procrastination in ['high', 'medium']:
        r = ensure_rec(
            title='Anti-Procrastination: 5-Minute Activation Rule',
            content='Cognitive resistance is highest before starting. Commit to sitting down for strictly 5 minutes on your next study topic. Starting breaks the friction barrier and smoothly activates neurochemical focus.',
            category='procrastination',
            priority='high',
            action_url='/tracker/focus/',
            action_label='Open Focus Room'
        )
        if r:
            created_recs.append(r)

    # 2. Learning Style Strategy
    if learning_style == 'visual':
        r = ensure_rec(
            title='Visual Synthesis: Concept Diagrams & Mind Maps',
            content='As a visual learner, abstract theory is best retained via structured mind maps and flowcharts. Transform your chapter notes into visual summaries or flow diagrams.',
            category='learning_style',
            priority='medium',
            action_url='/syllabus/',
            action_label='View Syllabus'
        )
        if r:
            created_recs.append(r)
    elif learning_style == 'kinesthetic':
        r = ensure_rec(
            title='Hands-On Application: Active Problem Solving',
            content='You retain information best by doing. Avoid passive reading—jump directly into practice problems, code implementations, and active retrieval drills.',
            category='learning_style',
            priority='high',
            action_url='/quizzes/',
            action_label='Take a Quiz'
        )
        if r:
            created_recs.append(r)
    else:
        r = ensure_rec(
            title='The Feynman Technique: Verbal Articulation',
            content='Solidify your mental models by teaching or explaining difficult concepts out loud in simple, non-jargon language as if teaching a beginner.',
            category='learning_style',
            priority='medium',
            action_url='/syllabus/',
            action_label='Explore Topics'
        )
        if r:
            created_recs.append(r)

    # 3. Exam Countdown Alerts
    urgent_subjects = Subject.objects.filter(user=user, exam_date__isnull=False)
    for subj in urgent_subjects:
        days = subj.days_until_exam
        if days is not None and 0 <= days <= 14:
            r = ensure_rec(
                title=f'Urgent: {subj.name} Exam in {days} Days',
                content=f'Prioritize high-yield chapters for {subj.code}. Switch from passive note-taking to active retrieval drills and timed past-paper practice sessions.',
                category='exam_countdown',
                priority='high',
                action_url='/planner/',
                action_label='View Timetable'
            )
            if r:
                created_recs.append(r)

    # 4. Spaced Repetition Cue
    r = ensure_rec(
        title='Ebbinghaus Forgetting Curve Countermeasure',
        content='Memories decay exponentially within 48 hours of learning. Spend 10 minutes conducting active recall on flashcards to cement short-term memories into permanent neural pathways.',
        category='strategy',
        priority='medium',
        action_url='/quizzes/flashcards/',
        action_label='Review Due Cards'
    )
    if r:
        created_recs.append(r)

    return created_recs


def get_current_gemini_key():
    """
    Retrieves the active Google Gemini API key.
    Dynamically checks the .env file first so any key changes are
    immediately active in real-time without needing a server restart.
    """
    try:
        env_file = Path(settings.BASE_DIR) / '.env'
        if env_file.exists():
            with open(env_file, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and line.startswith('GEMINI_API_KEY='):
                        val = line.split('=', 1)[1].strip().strip("'\"")
                        if val:
                            return val
    except Exception:
        pass
    return (getattr(settings, 'GEMINI_API_KEY', '') or os.environ.get('GEMINI_API_KEY', '')).strip()


def get_ai_engine_status():
    """
    Returns the currently active AI provider and configuration status.
    Reports the actual configured model and API status.
    """
    gemini_key = get_current_gemini_key()
    openai_key = (getattr(settings, 'OPENAI_API_KEY', '') or os.environ.get('OPENAI_API_KEY', '')).strip()
    configured_model = getattr(settings, 'GEMINI_MODEL', None) or os.environ.get('GEMINI_MODEL') or 'gemini-3.5-flash-lite'

    if gemini_key and len(gemini_key) > 10:
        return {
            'engine': 'Google Gemini Live AI',
            'model': configured_model,
            'is_external': True,
            'status': 'configured'
        }
    elif openai_key and len(openai_key) > 10:
        return {
            'engine': 'OpenAI Live AI',
            'model': 'gpt-4o-mini',
            'is_external': True,
            'status': 'configured'
        }
    else:
        return {
            'engine': 'Google Gemini Live AI (Key Required)',
            'model': configured_model,
            'is_external': True,
            'status': 'missing_key'
        }


def save_gemini_api_key(new_key):
    """
    Saves or clears GEMINI_API_KEY in the project .env file and active environment.
    Never exposes the key to frontend or logs.
    """
    new_key = (new_key or '').strip()
    env_file = Path(settings.BASE_DIR) / '.env'
    try:
        lines = []
        found = False
        if env_file.exists():
            with open(env_file, 'r', encoding='utf-8') as f:
                lines = f.readlines()
            for idx, line in enumerate(lines):
                if line.strip().startswith('GEMINI_API_KEY='):
                    lines[idx] = f"GEMINI_API_KEY={new_key}\n"
                    found = True
                    break
        if not found:
            lines.append(f"\nGEMINI_API_KEY={new_key}\n")
        with open(env_file, 'w', encoding='utf-8') as f:
            f.writelines(lines)
    except Exception as e:
        logger.error("Failed to write to .env file: %s", e)
        return False, str(e)

    os.environ['GEMINI_API_KEY'] = new_key
    if hasattr(settings, 'GEMINI_API_KEY'):
        settings.GEMINI_API_KEY = new_key
    return True, None


def test_gemini_api_key(candidate_key):
    """
    Validates a Google Gemini API key candidate against Gemini live API endpoints.
    Uses x-goog-api-key header to keep key out of URL.
    Does NOT report success if all model requests failed.
    """
    candidate_key = (candidate_key or '').strip()
    if not candidate_key:
        return False, "API key cannot be empty."
    if len(candidate_key) < 15:
        return False, "Invalid API key format. Please provide a valid Gemini API key from https://aistudio.google.com/app/apikey."

    test_payload = json.dumps({
        "contents": [{"parts": [{"text": "Hello"}]}],
        "generationConfig": {"maxOutputTokens": 4}
    }).encode('utf-8')

    models_to_test = ['gemini-3.5-flash-lite', 'gemini-3.5-flash']
    last_err = ""
    for target_model in models_to_test:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{target_model}:generateContent"
        req = urllib.request.Request(
            url,
            data=test_payload,
            headers={
                'Content-Type': 'application/json',
                'x-goog-api-key': candidate_key,
                'User-Agent': 'StudyAI-Advisor/2.0'
            }
        )
        try:
            with urllib.request.urlopen(req, timeout=12.0) as res:
                if res.status == 200:
                    return True, "Key verified successfully! Google Gemini Live AI is active."
        except urllib.error.HTTPError as e:
            if e.code in [400, 401, 403]:
                return False, f"Google returned HTTP {e.code} (Unauthorized / Invalid key). Please check your key at https://aistudio.google.com/app/apikey"
            elif e.code == 429:
                # Quota exceeded means key is authenticated but currently rate limited
                return True, "Key authenticated by Google, but currently rate-limited (HTTP 429). It will activate once quota resets."
            last_err = f"HTTP {e.code}"
        except Exception as e:
            last_err = str(e)

    return False, f"API test failed: {last_err or 'Unable to reach Gemini endpoints'}"


def clean_advisor_response(text):
    """
    Sanitizes response text while strictly preserving markdown formatting,
    code blocks, mathematical notation, LaTeX expressions, URLs, and technical terminology.
    Does not globally replace slash characters or remove mathematical symbols.
    """
    if not text:
        return ""
    # Strip leading decorative horizontal rules if present
    cleaned = re.sub(r'^(?:[0\-=_*~#]{3,}\s*\n+)+', '', text.strip())
    return cleaned.strip()


def build_gemini_contents(prior_msgs, current_user_message):
    """
    Converts multi-turn conversation history into Gemini API's strict alternating turn format:
    user -> model -> user -> model -> user (current question).
    - Preserves chronological ordering.
    - Avoids merging separate unanswered user messages into one prompt.
    - Preserves the correct user/model roles.
    - Does not include the current user message twice.
    """
    contents = []

    # Filter history into completed dialog turns to avoid dangling/merged prompts
    turn_pairs = []
    i = 0
    while i < len(prior_msgs):
        msg = prior_msgs[i]
        text = (msg.message or '').strip()
        if not text:
            i += 1
            continue

        if msg.sender == 'user':
            # Check if next message is an AI reply
            if i + 1 < len(prior_msgs) and prior_msgs[i + 1].sender == 'ai':
                ai_text = (prior_msgs[i + 1].message or '').strip()
                if ai_text:
                    turn_pairs.append(('user', text))
                    turn_pairs.append(('model', ai_text))
                    i += 2
                    continue
        i += 1

    # Keep at most last 6 turn pairs (12 messages) for clean focused context
    turn_pairs = turn_pairs[-12:]

    for role, text in turn_pairs:
        contents.append({
            'role': role,
            'parts': [{'text': text}]
        })

    # Append the current user question as the final turn
    contents.append({
        'role': 'user',
        'parts': [{'text': current_user_message.strip()}]
    })

    return contents


def _internal_get_ai_chat_response(user, user_message, session_id=None, current_msg_id=None):
    """
    Intelligent AI Assistant logic.
    Answers general educational questions across any domain (Computer Science, Mathematics,
    Physics, Chemistry, Biology, Psychology, History, Geography, Economics, General Knowledge, etc.).
    Uses student-specific context ONLY when relevant to the question.
    Communicates with Google Gemini using x-goog-api-key header and a 75-second generation timeout.
    """
    profile = getattr(user, 'profile', None)
    subjects = Subject.objects.filter(user=user)
    subject_names = ", ".join([f"{s.code}: {s.name}" for s in subjects]) or "General Academic Coursework"
    streak, _ = StudyStreak.objects.get_or_create(user=user)
    student_name = user.first_name or user.username

    # Intercept pure casual greetings with a short, warm, natural reply
    cleaned_lower = re.sub(r'[^\w\s]', '', user_message.lower()).strip()
    pure_greetings = {
        'hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon',
        'good evening', 'yo', 'sup', 'howdy', 'hi there', 'hello there', 'hey there'
    }
    if cleaned_lower in pure_greetings or (len(cleaned_lower.split()) <= 2 and any(w in cleaned_lower.split() for w in ['hi', 'hello', 'hey'])):
        return (
            f"Hello {student_name}! 👋 I am your **StudyAI Assistant**.\n\n"
            f"I can help you explore and understand any topic across Computer Science, Mathematics, Science, Humanities, or General Knowledge, as well as assist with your coursework and study planning.\n\n"
            f"What would you like to explore today?"
        )

    # Fetch recent multi-turn conversation history strictly for this user and session_id
    prior_msgs = []
    if session_id:
        from ai_assistant.models import ChatMessage
        history_qs = ChatMessage.objects.filter(user=user, session_id=session_id)
        if current_msg_id:
            history_qs = history_qs.exclude(id=current_msg_id)
        # Fetch the most recent 16 messages and order chronologically
        history_recent = list(history_qs.order_by('-created_at')[:16])
        prior_msgs = list(reversed(history_recent))

    # -------------------------------------------------------------
    # 1. Google Gemini Live API Integration
    # -------------------------------------------------------------
    gemini_key = get_current_gemini_key()
    if gemini_key and len(gemini_key) > 10:
        system_instruction = f"""You are StudyAI Advisor, an intelligent, articulate, all-rounder academic AI assistant.
Your goal is to provide accurate, clear, and comprehensive explanations across any educational discipline or general knowledge domain (including Computer Science, Mathematics, Physics, Chemistry, Biology, Psychology, History, Geography, Political Science, Economics, Language, and General Knowledge).

CORE PRINCIPLES:
1. ANSWER DIRECTLY: Address the user's actual question immediately in the first sentence. Avoid unnecessary filler or unsolicited study slogans.
2. ADAPTIVE DEPTH: Adjust response length to the nature of the prompt. Short factual questions get concise, direct answers; multifaceted conceptual topics receive structured, clear, step-by-step explanations.
3. FACTUAL ACCURACY & RIGOR: Prioritize factual correctness. Explain concepts thoroughly with clear definitions, intuitive examples, and solid reasoning.
4. CODE & PROGRAMMING: When answering programming questions (Java, Python, C++, JavaScript, SQL, Django ORM, etc.), provide complete, idiomatic, syntax-highlighted code blocks (```language ... ```) with helpful inline comments and explanations.
5. MATHEMATICS & FORMULAS: When presenting mathematical equations, calculus, or physics laws, use standard mathematical notation and LaTeX expressions ($...$ or $$...$$) where appropriate.
6. FORMATTING: Use clean GitHub-flavored Markdown including headings (##, ###), bullet points, bold emphasis, and numbered steps. Preserve slashes, operators, and technical terms intact.
7. STUDENT CONTEXT:
   Use student background information ONLY when the user specifically asks about their personal coursework, progress, timetable, syllabus, study habits, or revision planning.
   For ALL general educational or general knowledge questions (e.g. "What is deadlock in operating systems?", "What is psychology?", "Explain Java multithreading", "Explain Django ORM", "What is calculus?", "Explain black holes"), answer the subject matter directly and thoroughly WITHOUT mentioning the student's enrolled courses or study streaks!

STUDENT BACKGROUND PROFILE (Use only when specifically relevant):
- Student Name: {student_name}
- Academic Program: {profile.course_name if profile else 'Computer Science / Engineering'}
- Enrolled Courses: {subject_names}
- Active Study Streak: {streak.current_streak} days
- Peak Focus Window: {profile.peak_productivity_time if profile else 'Morning'}
- Preferred Learning Style: {profile.learning_style if profile else 'Visual'}"""

        gemini_contents = build_gemini_contents(prior_msgs, user_message)

        payload_bytes = json.dumps({
            "system_instruction": {
                "parts": [{"text": system_instruction}]
            },
            "contents": gemini_contents,
            "generationConfig": {
                "temperature": 0.65,
                "maxOutputTokens": 2048
            }
        }).encode('utf-8')

        primary_model = getattr(settings, 'GEMINI_MODEL', None) or os.environ.get('GEMINI_MODEL') or 'gemini-3.5-flash-lite'
        fallback_model = 'gemini-3.5-flash'
        models_to_try = [primary_model]
        if fallback_model != primary_model:
            models_to_try.append(fallback_model)
        for extra in ['gemini-flash-lite-latest', 'gemini-3.7-flash']:
            if extra not in models_to_try:
                models_to_try.append(extra)

        last_error_detail = None

        for idx, target_model in enumerate(models_to_try):
            try:
                # Use x-goog-api-key header instead of exposing API key in the URL
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{target_model}:generateContent"
                req = urllib.request.Request(
                    url,
                    data=payload_bytes,
                    headers={
                        'Content-Type': 'application/json',
                        'x-goog-api-key': gemini_key,
                        'User-Agent': 'StudyAI-Advisor/2.0'
                    }
                )
                # Generation timeout: 75.0 seconds
                with urllib.request.urlopen(req, timeout=75.0) as response:
                    res_body = json.loads(response.read().decode('utf-8'))
                    candidates = res_body.get('candidates', [])
                    if candidates:
                        cand = candidates[0]
                        finish_reason = cand.get('finishReason', '')
                        if finish_reason in ['SAFETY', 'RECITATION']:
                            logger.warning("[Gemini API] Response filtered with reason: %s", finish_reason)
                            return "The generated response was filtered by the provider's safety/recitation policy. Please rephrase your question slightly."

                        parts = cand.get('content', {}).get('parts', [])
                        if parts and 'text' in parts[0] and parts[0]['text'].strip():
                            return clean_advisor_response(parts[0]['text'])

            except urllib.error.HTTPError as e:
                err_body = ""
                try:
                    err_body = e.read().decode('utf-8')
                except Exception:
                    pass
                logger.warning("[Gemini API - %s] HTTP %d: %s", target_model, e.code, err_body[:200])

                if e.code in [401, 403]:
                    # Authentication / key permissions error: do not retry other models
                    logger.error("[Gemini API] Authentication error HTTP %d. Key is invalid or unauthorized.", e.code)
                    return f"Google Gemini API key is unauthorized or invalid (HTTP {e.code}). Please verify your GEMINI_API_KEY."

                elif e.code == 429:
                    # Account/key quota reached: do NOT retry other models repeatedly
                    logger.warning("[Gemini API] Rate limit or quota exhausted (HTTP 429).")
                    return "Google Gemini rate limit or quota exceeded (HTTP 429). Please wait a moment before asking another question."

                elif e.code == 404:
                    # Model not found or deprecated: try fallback model once
                    last_error_detail = f"Model {target_model} not found (HTTP 404)"
                    continue

                elif e.code in [500, 502, 503, 504]:
                    # Transient Google service error: try fallback model once with a brief pause
                    last_error_detail = f"Google service unavailable (HTTP {e.code})"
                    if idx < len(models_to_try) - 1:
                        import time
                        time.sleep(1.0)
                        continue
                    break

                else:
                    last_error_detail = f"API error (HTTP {e.code})"
                    continue

            except urllib.error.URLError as e:
                logger.warning("[Gemini API - %s] Network URLError: %s", target_model, e.reason)
                last_error_detail = f"Network connection failed: {e.reason}"
                if idx < len(models_to_try) - 1:
                    continue
                break

            except Exception as e:
                logger.warning("[Gemini API - %s] Request notice: %s", target_model, e)
                last_error_detail = str(e)
                if idx < len(models_to_try) - 1:
                    continue
                break

        if last_error_detail:
            logger.warning("[AI Advisor] Gemini generation failed: %s", last_error_detail)

    # -------------------------------------------------------------
    # 2. OpenAI API Fallback (if configured)
    # -------------------------------------------------------------
    openai_key = (getattr(settings, 'OPENAI_API_KEY', '') or os.environ.get('OPENAI_API_KEY', '')).strip()
    if openai_key and len(openai_key) > 10:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=openai_key, timeout=75.0)
            openai_messages = [{"role": "system", "content": "You are StudyAI Advisor, an intelligent all-rounder academic assistant. Answer directly, accurately, and articulately."}]
            for pm in prior_msgs:
                role = "user" if pm.sender == "user" else "assistant"
                openai_messages.append({"role": role, "content": pm.message})
            openai_messages.append({"role": "user", "content": user_message})

            completion = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=openai_messages,
                max_tokens=2048,
                temperature=0.6
            )
            if completion.choices and completion.choices[0].message.content:
                return clean_advisor_response(completion.choices[0].message.content)
        except Exception as e:
            logger.error("[OpenAI API] Error: %s", e)

    # -------------------------------------------------------------
    # 3. Honest Live Status Notification
    # -------------------------------------------------------------
    if not gemini_key:
        return (
            "No Google Gemini API key is configured. Please provide a valid `GEMINI_API_KEY` in the project `.env` "
            "file to receive live AI responses."
        )

    return (
        "I am currently unable to reach the Google Gemini live AI services due to a temporary network or provider issue. "
        "Please check your internet connection or verify your API key, and try again in a moment."
    )


def get_ai_chat_response(user, user_message, session_id=None, current_msg_id=None):
    """
    Public entry point for generating AI assistant responses.
    Guarantees clean formatting, accurate conversational continuity,
    and support for questions across all educational and general knowledge domains.
    """
    raw_response = _internal_get_ai_chat_response(
        user, 
        user_message, 
        session_id=session_id, 
        current_msg_id=current_msg_id
    )
    return clean_advisor_response(raw_response)
