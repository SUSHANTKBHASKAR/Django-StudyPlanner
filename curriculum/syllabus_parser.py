"""
AI-Powered Syllabus Document Parser & Dynamic Curriculum Engine.
Extracts and structures syllabus data from uploaded PDFs/images, OR dynamically synthesizes
a complete, academic 6-unit syllabus with subtopics when no official document is provided.
"""

import os
import re
import json
import base64
from io import BytesIO
import pypdf
from PIL import Image
from django.conf import settings


def extract_text_from_pdf(file_stream):
    """Extracts raw text from a PDF file stream using pypdf."""
    try:
        reader = pypdf.PdfReader(file_stream)
        text_pages = []
        for i, page in enumerate(reader.pages):
            txt = page.extract_text()
            if txt:
                text_pages.append(txt.strip())
        return "\n\n".join(text_pages)
    except Exception as e:
        return f"[PDF Extraction Error: {str(e)}]"


def auto_assign_course_code(name, category='technical', existing_codes=None):
    """
    Auto-assigns an authentic, official college course code based on category and subject name
    when the student does not provide or cannot remember a course code.
    Examples:
      - Aptitude / PEA -> PEA305, PEA306, APT101
      - Technical / CS -> CS201, CS301, CSE401, CSE406
      - Mathematics -> MTH101, MTH201, STAT301
      - Engineering -> ENG101, ECE201, MEC301
      - Management -> MGT101, FIN201, BUS301
      - Humanities -> HUM101, SOC201, PSY101
      - Science -> SCI101, PHY101, CHM101
      - Language / Soft Skills -> PEL101, COM201
    """
    existing = set(c.upper() for c in (existing_codes or []))
    name_clean = (name or '').strip()
    name_lower = name_clean.lower()
    cat_lower = (category or 'technical').lower()

    # 1. If subject title has an embedded code or digits (e.g. 'PEA 305', 'CS 401', '306')
    explicit_match = re.search(r'([A-Za-z]{2,5})\s*[-_]?\s*(\d{2,4})', name_clean)
    if explicit_match:
        code_cand = f"{explicit_match.group(1).upper()}{explicit_match.group(2)}"
        if code_cand not in existing:
            return code_cand

    num_match = re.search(r'\b(\d{3,4})\b', name_clean)
    num_suffix = num_match.group(1) if num_match else None

    # 2. Specific domain keywords and categories
    if 'pea' in name_lower or cat_lower == 'aptitude' or any(k in name_lower for k in ['aptitude', 'reasoning', 'analytical']):
        prefix = 'PEA'
        cand_numbers = [num_suffix] if num_suffix else ['305', '306', '101', '201', '301', '302', '401']
    elif cat_lower == 'mathematics' or any(k in name_lower for k in ['calculus', 'algebra', 'math', 'statistics', 'discrete']):
        prefix = 'MTH'
        cand_numbers = [num_suffix] if num_suffix else ['101', '201', '202', '301', '302']
    elif cat_lower == 'management' or any(k in name_lower for k in ['business', 'management', 'finance', 'marketing', 'accounting']):
        prefix = 'MGT'
        cand_numbers = [num_suffix] if num_suffix else ['101', '201', '301', '401']
    elif cat_lower == 'humanities' or any(k in name_lower for k in ['history', 'literature', 'philosophy', 'sociology', 'ethics']):
        prefix = 'HUM'
        cand_numbers = [num_suffix] if num_suffix else ['101', '102', '201', '301']
    elif cat_lower == 'science' or any(k in name_lower for k in ['physics', 'chemistry', 'biology', 'quantum']):
        prefix = 'SCI'
        cand_numbers = [num_suffix] if num_suffix else ['101', '102', '201', '301']
    elif cat_lower == 'language' or any(k in name_lower for k in ['english', 'communication', 'verbal', 'soft skills']):
        prefix = 'PEL'
        cand_numbers = [num_suffix] if num_suffix else ['101', '102', '201', '301']
    elif cat_lower == 'engineering' or any(k in name_lower for k in ['mechanical', 'civil', 'electrical', 'electronics']):
        prefix = 'ENG'
        cand_numbers = [num_suffix] if num_suffix else ['101', '201', '301', '401']
    else:  # technical / computer science
        if 'data structure' in name_lower:
            prefix, cand_numbers = 'CS', ['201', '202', '203']
        elif 'operating system' in name_lower:
            prefix, cand_numbers = 'CS', ['301', '401', '302']
        elif 'distributed' in name_lower:
            prefix, cand_numbers = 'CSE', ['401', '402', '403']
        elif 'database' in name_lower or 'sql' in name_lower:
            prefix, cand_numbers = 'CS', ['304', '305', '204']
        elif 'network' in name_lower:
            prefix, cand_numbers = 'CS', ['402', '403', '303']
        elif 'java' in name_lower:
            prefix, cand_numbers = 'CSE', ['406', '202', '302']
        elif 'python' in name_lower or 'machine learning' in name_lower or 'artificial' in name_lower:
            prefix, cand_numbers = 'AI', ['301', '302', '101']
        else:
            prefix = 'CS'
            cand_numbers = [num_suffix] if num_suffix else ['101', '102', '201', '202', '301', '401']

    for num in cand_numbers:
        if num:
            cand = f"{prefix}{num}"
            if cand not in existing:
                return cand

    # Sequential increment fallback
    counter = 101
    while f"{prefix}{counter}" in existing:
        counter += 1
    return f"{prefix}{counter}"


# Import Flexible Course Validation Engine
from curriculum.course_validator import (
    validate_academic_course,
    validate_academic_subject_name,
    CourseValidationResult,
    normalize_course_name
)


def validate_academic_syllabus_document(text, filename=""):
    """
    Validates whether an uploaded PDF or image is an authentic academic syllabus or study document.
    Rejects commercial invoices, shopping receipts, bank statements, bills, tickets, memes,
    or random non-study documents.
    Returns: (is_valid: bool, error_message: str)
    """
    if not text or len(text.strip()) < 25:
        return False, "The uploaded file contains insufficient or unreadable text. Please upload a clear PDF or image containing course syllabus contents."

    text_lower = text.lower()
    filename_lower = filename.lower()

    # 1. Non-Study / Commercial / Personal Document Rejection Patterns
    non_study_signals = [
        'tax invoice', 'invoice no', 'invoice date', 'bill to', 'ship to', 'billing address',
        'shipping address', 'subtotal', 'grand total', 'amount due', 'amount payable',
        'order summary', 'gstin', 'pan no', 'credit card ending', 'payment transaction',
        'payment receipt', 'e-ticket', 'boarding pass', 'pnr number', 'flight reservation',
        'hotel booking', 'utility bill', 'electricity bill', 'water bill', 'restaurant menu',
        'food order', 'delivery address', 'tracking number', 'cash receipt', 'salary slip',
        'payslip', 'bank statement', 'account balance', 'medical prescription', 'doctor note',
        'receipt', 'invoice', 'boarding_pass', 'airline ticket', 'bus ticket', 'train ticket'
    ]

    # Quick check on filename for non-study signals
    for n_sig in ['invoice', 'receipt', 'bill', 'ticket', 'boarding', 'salary', 'payslip', 'statement', 'amazon_order']:
        if n_sig in filename_lower and not any(k in filename_lower for k in ['syllabus', 'course', 'curriculum', 'study']):
            return False, f"Upload rejected: The file '{filename}' appears to be a commercial or non-academic document ({n_sig}). Our system only accepts course syllabi, curriculum schedules, and academic study outlines."

    matched_negative = [s for s in non_study_signals if s in text_lower]
    if len(matched_negative) >= 2 or ('invoice' in text_lower and ('total' in text_lower or 'tax' in text_lower or 'amount' in text_lower)):
        matched_str = ", ".join(matched_negative[:3])
        return False, f"Upload rejected: The file appears to be a commercial or non-academic document ({matched_str}). Our system only accepts course syllabi, curriculum schedules, and academic study outlines."

    # 2. Positive Academic Indicators
    academic_signals = [
        'syllabus', 'curriculum', 'course', 'unit', 'module', 'chapter', 'topics',
        'credits', 'semester', 'lecture', 'prerequisite', 'objectives', 'outcomes',
        'learning outcomes', 'course outcomes', 'textbook', 'reference book',
        'examination', 'evaluation', 'grading', 'internal assessment', 'b.tech', 'm.tech',
        'bca', 'mca', 'bsc', 'msc', 'b.e', 'department of', 'academics', 'weightage',
        'hours', 'theory', 'practical', 'lab', 'co1', 'co2', 'co3', 'co4', 'co5', 'co6',
        'program', 'engineering', 'science', 'mathematics', 'technology'
    ]

    matched_positive = [s for s in academic_signals if s in text_lower]

    # Also check if filename has syllabus signals
    filename_signals = ['syllabus', 'curriculum', 'course', 'unit', 'cs', 'cse', 'it', 'exam', 'module', 'study']
    if any(k in filename_lower for k in filename_signals):
        matched_positive.append('filename_match')

    # 3. LLM AI Verification (if key available)
    openai_key = os.getenv("OPENAI_API_KEY", "") or getattr(settings, 'OPENAI_API_KEY', '')
    if openai_key:
        try:
            import openai
            client = openai.OpenAI(api_key=openai_key)
            prompt = (
                "You are an academic document verification officer for a university study planner.\n"
                "Determine if the following extracted document text represents an authentic academic course syllabus, "
                "curriculum outline, lecture schedule, or educational study material.\n\n"
                "If the text is a bill, invoice, receipt, meme, non-educational photo, ticket, bank statement, "
                "or completely unrelated non-study file, set is_academic_syllabus to false.\n\n"
                "Return strictly valid JSON:\n"
                "{\"is_academic_syllabus\": true or false, \"reason\": \"brief explanation\"}\n\n"
                f"Document text snippet:\n{text[:2500]}"
            )
            res = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are a university academic verification engine. Reject non-study documents."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.0
            )
            parsed = json.loads(res.choices[0].message.content)
            if not parsed.get("is_academic_syllabus", True):
                reason = parsed.get("reason", "The document is not an educational study syllabus.")
                return False, f"Upload rejected: {reason} Please upload a valid college or school syllabus document."
        except Exception:
            pass

    # Heuristic Decision: Must have at least 2 distinct academic indicators (or 1 strong indicator like 'syllabus')
    if 'syllabus' in text_lower or 'curriculum' in text_lower or len(matched_positive) >= 2:
        return True, ""

    return False, "Upload rejected: The uploaded document does not contain recognizable course syllabus or academic curriculum contents. Please upload an official syllabus PDF or module outline."


def parse_syllabus_with_ai_or_heuristics(text, filename=""):
    """
    Parses raw syllabus text into structured curriculum format.
    Uses OpenAI / Gemini if available, otherwise executes high-fidelity heuristic parsing.
    """
    openai_key = os.getenv("OPENAI_API_KEY", "") or getattr(settings, 'OPENAI_API_KEY', '')

    # 1. Attempt LLM extraction if API key is set
    if openai_key:
        try:
            import openai
            client = openai.OpenAI(api_key=openai_key)
            prompt = (
                "Extract this college syllabus into structured JSON.\n"
                "CRITICAL: The 'course_name' must be the ACTUAL SUBJECT NAME (e.g. 'Advanced Java Programming', 'Computer Networks', 'Operating Systems'). "
                "Do NOT use 'Course Outcomes', 'Outcomes:', 'Objectives', 'Syllabus', or section headings as the course_name.\n\n"
                "Schema:\n"
                "{\n"
                '  "course_name": "Full Course Name",\n'
                '  "course_code": "Code e.g. CSE406",\n'
                '  "credit_hours": 4,\n'
                '  "difficulty": 3,\n'
                '  "chapters": [\n'
                '    {\n'
                '      "title": "Chapter or Unit Title",\n'
                '      "topics": [\n'
                '        { "title": "Topic Title", "estimated_minutes": 45 }\n'
                '      ]\n'
                '    }\n'
                '  ]\n'
                "}\n\n"
                f"Syllabus Document Text:\n{text[:6000]}"
            )
            res = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are an academic syllabus parser. Return strictly valid JSON with the exact subject name."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.1
            )
            parsed = json.loads(res.choices[0].message.content)
            if parsed.get("chapters") and parsed.get("course_name") and "outcome" not in parsed.get("course_name", "").lower():
                return parsed
        except Exception as e:
            print("LLM parsing fallback triggered:", e)

    # 2. Intelligent Academic Heuristic Pattern Parser
    return heuristic_syllabus_parser(text, filename)


def heuristic_syllabus_parser(text, filename=""):
    """
    Heuristic rule-based regex parser that extracts college course titles, units, and topics.
    Works offline with zero external API dependencies.
    """
    lines = [l.strip() for l in text.splitlines() if l.strip()]

    # Extract Course Code (e.g. CSE406, CS301, CSE-204, MATH101, IT405)
    code_match = re.search(r'\b([A-Z]{2,4}[-\s]?\d{3,4}[A-Z]?)\b', text)
    course_code = code_match.group(1).replace(" ", "") if code_match else "CS101"

    # Words that should NEVER be used as the course name
    bad_header_pattern = re.compile(
        r'^(course\s+)?(outcomes?|objectives?|overview|description|prerequisites?|credits?|marks?|syllabus|curriculum|department|b\.tech|m\.tech|bca|mca|semester|academic|evaluation|scheme|units?|modules?|contents?)\b|^\s*co\d+\s*::|:\s*$',
        re.IGNORECASE
    )

    course_name = ""

    # Strategy 1: Look for explicit labels: 'Course Title: ...', 'Subject Name: ...', 'Paper: ...'
    for line in lines[:15]:
        m = re.search(r'^(?:course|subject|paper)\s+(?:name|title)\s*[:\-–]\s*(.+)$', line, re.IGNORECASE)
        if m:
            cand = m.group(1).strip(' :-–')
            if len(cand) > 3 and not bad_header_pattern.match(cand):
                course_name = cand.title()
                break

    # Strategy 2: Look immediately adjacent to the detected course code
    if not course_name and code_match:
        code = code_match.group(1).strip()
        for i, line in enumerate(lines[:12]):
            if code in line:
                after_code = re.sub(rf'^.*?\b{re.escape(code)}\b\s*[:\-–]?\s*', '', line).strip(' :-–')
                if after_code and len(after_code) > 3 and not bad_header_pattern.match(after_code):
                    course_name = after_code.title()
                    break

                for j in range(i + 1, min(i + 5, len(lines))):
                    cand = lines[j].strip(' :-–')
                    if cand and len(cand) > 3 and not bad_header_pattern.match(cand):
                        course_name = cand.title()
                        break
                if course_name:
                    break

    # Strategy 3: Check lines preceding "Course Outcomes", "Unit I", or "Syllabus"
    if not course_name:
        for line in lines[:10]:
            cleaned = line.strip(' :-–')
            if len(cleaned) > 3 and not bad_header_pattern.match(cleaned):
                if not re.search(r'university|college|institute|department\s+of|technology|engineering\s+and', cleaned, re.IGNORECASE):
                    course_name = cleaned.title()
                    break

    # Strategy 4: Fallback to uploaded file name
    if not course_name and filename:
        clean_name = os.path.splitext(filename)[0].replace("_", " ").replace("-", " ").title()
        if len(clean_name) > 3:
            course_name = clean_name

    if not course_name:
        course_name = "College Academic Course"

    unit_pattern = re.compile(
        r'^(unit|module|chapter|section)\s*([0-9]+|[ivx]+)\s*[:\-–]?\s*(.*)$',
        re.IGNORECASE
    )

    chapters = []
    current_chapter = None

    for idx, line in enumerate(lines):
        match = unit_pattern.match(line)
        if match:
            unit_type = match.group(1).title()
            unit_num = match.group(2).upper()
            unit_title = match.group(3).strip(' :-–')

            if not unit_title and idx + 1 < len(lines):
                next_line = lines[idx + 1].strip(' :-–')
                if 2 < len(next_line) < 60 and not unit_pattern.match(next_line) and not bad_header_pattern.match(next_line):
                    unit_title = next_line

            if not unit_title:
                unit_title = f"{unit_type} {unit_num}"
            elif not unit_title.lower().startswith(unit_type.lower()):
                unit_title = f"{unit_type} {unit_num}: {unit_title}"

            current_chapter = {
                "title": unit_title,
                "topics": []
            }
            chapters.append(current_chapter)
        elif current_chapter:
            if re.match(r'^\s*co\d+\s*::', line, re.IGNORECASE):
                continue

            subline = re.sub(r'^[•\-\*\d+\.]\s*', '', line).strip(' :-–')
            if not subline or bad_header_pattern.match(subline):
                continue

            if ';' in subline:
                items = [t.strip(' ,-') for t in subline.split(';') if len(t.strip()) > 3]
                for it in items:
                    current_chapter["topics"].append({"title": it, "estimated_minutes": 45})
            elif len(subline) > 3 and len(subline) < 140 and not re.search(r'hours|credits|textbook|reference|marks|weightage', subline, re.IGNORECASE):
                current_chapter["topics"].append({"title": subline, "estimated_minutes": 45})

    # If no standard units were detected, split document into logical units by topics
    if not chapters:
        meaningful_lines = [
            re.sub(r'^[•\-\*\d+\.]\s*', '', l).strip(' :-–') for l in lines 
            if 4 < len(l) < 90 and not bad_header_pattern.match(l) and not re.search(r'university|college|department|syllabus|semester|exam|marks|credits|page', l, re.IGNORECASE)
        ]
        
        if meaningful_lines:
            chunk_size = max(2, len(meaningful_lines) // 3)
            for i in range(0, len(meaningful_lines), chunk_size):
                chunk = meaningful_lines[i:i + chunk_size]
                ch_title = f"Module {len(chapters) + 1}: {chunk[0][:40]}"
                ch_topics = [{"title": t, "estimated_minutes": 45} for t in chunk[1:]]
                if not ch_topics:
                    ch_topics = [{"title": chunk[0], "estimated_minutes": 45}]
                chapters.append({"title": ch_title, "topics": ch_topics})

    if not chapters:
        # Fallback to dynamic 6-unit syllabus generator
        chapters = generate_dynamic_6unit_syllabus(course_name, course_code)

    return {
        "course_name": course_name,
        "course_code": course_code,
        "credit_hours": 4,
        "difficulty": 3,
        "chapters": chapters
    }




def generate_dynamic_6unit_syllabus(course_name, course_code="CS101", semester=1, university="", category="", academic_year=""):
    """
    Dynamically generates a comprehensive, academic 6-unit syllabus with relevant
    subtopics and study duration estimates for ANY course name, semester, and university
    using AI (OpenAI / Gemini) or dynamic academic synthesis.
    Eliminates all hardcoded courses and static dictionaries.
    """
    from curriculum.services.ai_syllabus_service import generate_dynamic_syllabus
    return generate_dynamic_syllabus(
        course_name=course_name,
        semester=semester,
        university=university,
        category=category,
        course_code=course_code,
        academic_year=academic_year
    )


def populate_subject_with_dynamic_syllabus(subject, force=False, user=None):
    """
    Populates a Subject with a dynamically generated 6-unit syllabus and subtopics in the database.
    If the subject already has chapters and force=False, returns existing chapters.
    Uses atomic transaction to preserve previous syllabus if generation fails.
    """
    if subject.chapters.exists() and not force:
        return list(subject.chapters.all())

    from curriculum.services.ai_syllabus_service import (
        generate_dynamic_syllabus,
        replace_subject_syllabus_atomic
    )

    units_data = generate_dynamic_syllabus(
        course_name=subject.name,
        semester=subject.semester or 1,
        university=subject.university or "",
        category=subject.category or "",
        course_code=subject.code or "",
        academic_year=getattr(subject, 'academic_year', '') or "",
        subject=subject
    )
    return replace_subject_syllabus_atomic(subject, units_data, user=user)
