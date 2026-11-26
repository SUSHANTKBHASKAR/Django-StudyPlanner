"""
Revision AI Service — Powered by Google Gemini with Offline Pedagogical Fallback.
Provides simple, clear Revision Notes, Flashcards, and Practice Quizzes for students.
"""

import json
import logging
import urllib.request
import urllib.error
import re
from django.utils import timezone
from ai_assistant.advisor import get_current_gemini_key

logger = logging.getLogger(__name__)


def _call_gemini_json(prompt, system_instruction):
    """
    Calls Google Gemini Live API requesting JSON output.
    Uses multi-model cascade across Gemini endpoints for 24*7 uptime.
    Returns parsed dictionary/list or None if unavailable/offline.
    """
    gemini_key = get_current_gemini_key()
    if not gemini_key or len(gemini_key) < 10:
        return None

    candidate_models = [
        'gemini-3.5-flash-lite',
        'gemini-3.5-flash',
        'gemini-3.7-flash',
        'gemini-flash-lite-latest',
        'gemini-flash-latest'
    ]

    payload = {
        "system_instruction": {
            "parts": [{"text": system_instruction}]
        },
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": 2048,
            "responseMimeType": "application/json"
        }
    }

    payload_data = json.dumps(payload).encode('utf-8')

    for target_model in candidate_models:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{target_model}:generateContent"
        try:
            req = urllib.request.Request(
                url,
                data=payload_data,
                headers={
                    'Content-Type': 'application/json',
                    'x-goog-api-key': gemini_key,
                    'User-Agent': 'StudyAI-RevisionEngine/1.0'
                }
            )
            with urllib.request.urlopen(req, timeout=75.0) as resp:
                data = json.loads(resp.read().decode('utf-8'))
                candidates = data.get('candidates', [])
                if candidates:
                    raw_text = candidates[0].get('content', {}).get('parts', [{}])[0].get('text', '')
                    if raw_text:
                        cleaned = re.sub(r'^```json\s*', '', raw_text.strip())
                        cleaned = re.sub(r'```$', '', cleaned).strip()
                        return json.loads(cleaned)
        except Exception as e:
            logger.warning("[Revision AI - %s] Notice: %s", target_model, e)
            continue

    return None


def generate_revision_notes_ai(topic_title, subject_name="", unit_title=""):
    """
    Generates structured revision notes in simple, student-friendly language.
    """
    system_inst = """You are a helpful and friendly tutor creating clear, easy-to-understand revision notes for a student.
Use simple language. Avoid overly dense academic jargon. Explain concepts step by step with everyday analogies where helpful.
Return strictly valid JSON matching this schema:
{
  "title": "Topic Title",
  "overview": "Clear explanation of the topic in simple words.",
  "definitions": "Key terms and definitions explained clearly with bullet points.",
  "key_concepts": "Important points to remember and how things work.",
  "formulas_or_code": "Helpful code example or formula with clear comments.",
  "examples": "Easy real-world examples showing how it is used.",
  "exam_tips": "Practical tips on what examiners usually ask and common mistakes to avoid."
}"""

    prompt = f"Create easy-to-understand study revision notes for:\nSubject: {subject_name}\nUnit: {unit_title}\nTopic: {topic_title}"

    ai_data = _call_gemini_json(prompt, system_inst)
    if isinstance(ai_data, dict) and 'overview' in ai_data:
        return ai_data

    # --- Student-Friendly Offline Fallback ---
    clean_topic = topic_title.strip()
    return {
        "title": f"Study Notes: {clean_topic}",
        "overview": (
            f"**{clean_topic}** is an important topic in **{subject_name or 'your course'}**.\n\n"
            f"In simple terms, this topic helps you understand how systems organize data, execute tasks, "
            f"and solve problems efficiently. Learning this will give you a strong foundation for both your exams "
            f"and practical projects."
        ),
        "definitions": (
            f"• **{clean_topic}**: The main concept or method used to manage tasks and data in this topic.\n"
            f"• **Efficiency**: How fast a solution runs and how little memory it uses.\n"
            f"• **Best Practices**: The recommended, standard way to write and organize this in real projects."
        ),
        "key_concepts": (
            f"1. **How it Works**: Step-by-step process of how {clean_topic} handles inputs and produces results.\n"
            f"2. **Why We Use It**: It makes code easier to read, faster to execute, and less prone to errors.\n"
            f"3. **When to Choose It**: Best used when you need reliable performance and clean structure.\n"
            f"4. **Common Mistakes**: Forgetting boundary conditions (like empty inputs or null values)."
        ),
        "formulas_or_code": (
            f"// Simple example demonstrating {clean_topic}\n"
            f"public class {re.sub(r'[^a-zA-Z0-9]', '', clean_topic) or 'Example'} {{\n"
            f"    public static void main(String[] args) {{\n"
            f"        System.out.println(\"Running verified solution for: {clean_topic}\");\n"
            f"        // Step 1: Initialize input\n"
            f"        // Step 2: Process data efficiently\n"
            f"        // Step 3: Return clear output\n"
            f"    }}\n"
            f"}}"
        ),
        "examples": (
            f"• Used in modern web apps and mobile apps to handle user requests smoothly.\n"
            f"• Used in databases and search engines to find records without slowing down.\n"
            f"• Standard interview topic asked by top tech companies."
        ),
        "exam_tips": (
            f"★ **Top Exam Tip**: Teachers love asking for definition, 2 advantages, and a short code example.\n"
            f"★ Always write the time complexity (e.g. O(1), O(N), or O(log N)) in your answer.\n"
            f"★ Make sure to mention edge cases like empty inputs or null checks."
        )
    }


def generate_revision_flashcards_ai(topic_title, subject_name="", unit_title="", count=5, difficulty="medium"):
    """
    Generates student-friendly question-and-answer flashcards.
    """
    system_inst = f"""You are a friendly study coach. Generate {count} clear, simple flashcards for a student.
Avoid confusing technical words. Explain terms simply.
Return strictly valid JSON array of objects:
[
  {{
    "front_prompt": "Clear, friendly question?",
    "back_answer": "Simple, direct answer explaining the concept clearly.",
    "difficulty": "{difficulty}"
  }}
]"""

    prompt = f"Generate {count} {difficulty} flashcards in simple words for:\nSubject: {subject_name}\nUnit: {unit_title}\nTopic: {topic_title}"

    ai_data = _call_gemini_json(prompt, system_inst)
    if isinstance(ai_data, list) and len(ai_data) > 0 and 'front_prompt' in ai_data[0]:
        return ai_data

    # --- Student-Friendly Fallback Flashcards ---
    clean = topic_title.strip()
    return [
        {
            "front_prompt": f"What is {clean} in simple words?",
            "back_answer": f"{clean} is an organized way to manage and process data in {subject_name or 'software systems'} so your programs run smoothly and reliably.",
            "difficulty": difficulty
        },
        {
            "front_prompt": f"Why is {clean} important for exams and projects?",
            "back_answer": "It provides a proven, efficient pattern that saves time, prevents bugs, and makes your code clean and easy to maintain.",
            "difficulty": difficulty
        },
        {
            "front_prompt": f"What is the typical speed / time complexity of {clean}?",
            "back_answer": "Most standard operations run in O(1) constant time, O(log N) logarithmic time, or O(N) linear time depending on the data structure used.",
            "difficulty": difficulty
        },
        {
            "front_prompt": f"What common mistake should you watch out for in {clean}?",
            "back_answer": "Always check for empty inputs, null pointers, and boundary conditions to avoid unexpected errors.",
            "difficulty": difficulty
        },
        {
            "front_prompt": f"Give a quick real-life example where {clean} is used.",
            "back_answer": "In applications like online shopping, social feeds, and search bars to process information quickly when multiple users interact.",
            "difficulty": difficulty
        }
    ]


def generate_revision_quiz_ai(topic_title, subject_name="", unit_title="", count=5, difficulty="medium"):
    """
    Generates practice MCQs with 4 options and simple, understandable explanations.
    """
    system_inst = f"""You are a helpful teacher creating a {count}-question practice quiz for a student.
Use clear, friendly English. Avoid unnecessary jargon.
Return strictly valid JSON array of objects:
[
  {{
    "prompt": "Clear, direct question?",
    "option_a": "First option",
    "option_b": "Second option",
    "option_c": "Third option",
    "option_d": "Fourth option",
    "correct_option": "A",
    "explanation": "Simple explanation of why this answer is correct and why it matters."
  }}
]"""

    prompt = f"Create {count} clear {difficulty} quiz questions for:\nSubject: {subject_name}\nUnit: {unit_title}\nTopic: {topic_title}"

    ai_data = _call_gemini_json(prompt, system_inst)
    if isinstance(ai_data, list) and len(ai_data) > 0 and 'prompt' in ai_data[0]:
        return ai_data

    # --- Student-Friendly Fallback MCQs ---
    clean = topic_title.strip()
    return [
        {
            "prompt": f"What is the main goal of {clean}?",
            "option_a": f"To organize and process data efficiently in {subject_name or 'your course'}.",
            "option_b": "To shut down the computer hardware automatically.",
            "option_c": "To waste memory by repeating unnecessary steps.",
            "option_d": "To permanently delete project source code.",
            "correct_option": "A",
            "explanation": f"{clean} is designed to make data processing organized, fast, and reliable."
        },
        {
            "prompt": f"When checking the performance of {clean}, what matters most?",
            "option_a": "The color theme of your code editor",
            "option_b": "How fast it runs and how much memory it uses as data grows",
            "option_c": "The length of your monitor cable",
            "option_d": "The keyboard sound while typing",
            "correct_option": "B",
            "explanation": "Runtime speed (Time Complexity) and memory usage (Space Complexity) determine how well code scales."
        },
        {
            "prompt": f"What is an important edge case to test when implementing {clean}?",
            "option_a": "Empty lists, single elements, or null values",
            "option_b": "Running only on weekends",
            "option_c": "Words containing only capital letters",
            "option_d": "Disconnecting the mouse completely",
            "correct_option": "A",
            "explanation": "Testing with empty inputs or null checks ensures your program doesn't crash in unexpected situations."
        },
        {
            "prompt": f"What is a major advantage of using {clean} in software projects?",
            "option_a": "It makes programs easier to read, test, and maintain",
            "option_b": "It doubles physical computer hardware weight",
            "option_c": "It scrambles variable names into random symbols",
            "option_d": "It prevents the user from saving any files",
            "correct_option": "A",
            "explanation": "Using standard patterns keeps your project clean, readable, and easy to build upon."
        },
        {
            "prompt": "Why is regular revision and self-testing helpful before exams?",
            "option_a": "It helps you remember concepts much longer than last-minute cramming",
            "option_b": "It reboots the computer operating system",
            "option_c": "It changes screen brightness automatically",
            "option_d": "It requires less storage space on your hard drive",
            "correct_option": "A",
            "explanation": "Reviewing topics with short quizzes strengthens your memory and ensures you recall information easily during exams."
        }
    ]
