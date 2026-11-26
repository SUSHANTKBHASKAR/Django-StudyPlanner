import os
import re
import json
from django.conf import settings
from django.contrib.auth.models import User
from django.utils import timezone


class CourseValidationResult:
    """
    Structured outcome of a course name validation check.
    Supports unpacking as (is_valid, error_message) for backwards compatibility.
    """
    def __init__(self, is_valid, status, message="", confidence=1.0, is_uncertain=False, verification_source="heuristic", record=None):
        self.is_valid = bool(is_valid)
        self.status = str(status)               # 'valid', 'invalid', 'uncertain', 'student_confirmed', 'admin_verified'
        self.message = str(message)             # User-facing message / explanation
        self.confidence = float(confidence)     # 0.0 to 1.0
        self.is_uncertain = bool(is_uncertain)  # True when requires student confirmation
        self.verification_source = str(verification_source)
        self.record = record

    def __iter__(self):
        """Allows legacy unpacking: is_valid, error_message = validate(...)"""
        yield self.is_valid
        yield self.message

    def to_dict(self):
        return {
            'is_valid': self.is_valid,
            'status': self.status,
            'message': self.message,
            'confidence': self.confidence,
            'is_uncertain': self.is_uncertain,
            'requires_confirmation': self.is_uncertain,
            'verification_source': self.verification_source
        }

    def __repr__(self):
        return f"<CourseValidationResult is_valid={self.is_valid} status='{self.status}' is_uncertain={self.is_uncertain}>"


def normalize_course_name(name):
    """
    Normalizes course titles for robust, case-insensitive comparison.
    - Strips leading/trailing whitespace
    - Replaces internal multiple whitespace with a single space
    - Strips dots inside common acronyms (B.Tech -> btech, LL.B -> llb)
    """
    if not name or not isinstance(name, str):
        return ""
    cleaned = name.strip()
    # Normalize whitespace
    cleaned = re.sub(r'\s+', ' ', cleaned)
    # Lowercase
    lowered = cleaned.lower()
    # Remove dots between letters: 'b.tech' -> 'btech', 'll.b' -> 'llb'
    no_dots = re.sub(r'(?<=[a-z0-9])\.(?=[a-z0-9])', '', lowered)
    return no_dots.strip()


# Predefined Catalog of Recognized Degrees, Qualifications, Disciplines, and Academic Keywords
RECOGNIZED_DEGREES_AND_TITLES = {
    # Core Computer Science, Programming & IT Subjects
    'dsa', 'data structures', 'algorithms', 'data structures and algorithms', 'data structures & algorithms',
    'design and analysis of algorithms', 'daa', 'analysis of algorithms',
    'python', 'python programming', 'java', 'core java', 'advanced java', 'java programming',
    'c', 'c programming', 'c++', 'cpp', 'c/c++', 'c#', 'c sharp', 'c# programming',
    'r', 'r programming', 'golang', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin',
    'web development', 'web technology', 'web technologies', 'wt', 'internet technologies',
    'full stack development', 'frontend development', 'backend development',
    'html', 'css', 'javascript', 'typescript', 'react', 'react.js', 'node', 'node.js', 'nodejs',
    'express', 'express.js', 'django', 'flask', 'spring boot', 'angular', 'vue',
    'database management systems', 'database management', 'database systems', 'dbms', 'rdbms',
    'sql', 'nosql', 'mongodb', 'mysql', 'postgresql', 'oracle database', 'oracle',
    'operating systems', 'operating system', 'os', 'linux', 'unix', 'system programming',
    'computer networks', 'computer networking', 'networking', 'cn', 'data communications',
    'data communications and networking', 'dccn', 'network security',
    'cybersecurity', 'cyber security', 'information security', 'infosec', 'cryptography',
    'cryptography and network security', 'ethical hacking', 'penetration testing',
    'artificial intelligence', 'ai', 'machine learning', 'ml', 'deep learning', 'dl',
    'natural language processing', 'nlp', 'computer vision', 'cv', 'neural networks',
    'generative ai', 'genai', 'llm', 'data science', 'big data', 'big data analytics',
    'data analytics', 'data warehousing', 'data mining', 'business intelligence',
    'software engineering', 'se', 'object oriented programming', 'object-oriented programming',
    'object oriented programming with c++', 'object oriented programming with java',
    'oop', 'oops', 'system design', 'software testing', 'quality assurance', 'agile methodology',
    'devops', 'docker', 'kubernetes', 'ci/cd', 'cloud computing', 'aws', 'azure', 'gcp',
    'distributed systems', 'grid computing', 'parallel computing', 'high performance computing',
    'theory of computation', 'toc', 'automata', 'automata theory', 'formal languages',
    'compiler design', 'cd', 'compiler construction',
    'computer organization and architecture', 'computer organization', 'computer architecture', 'coa',
    'microprocessors', 'microprocessor', 'microcontrollers', 'microcontroller',
    'embedded systems', 'iot', 'internet of things', 'robotics', 'mechatronics',
    'mobile computing', 'mobile application development', 'android development', 'ios development',

    # Mathematics & Statistics
    'math', 'maths', 'mathematics', 'applied mathematics', 'engineering mathematics',
    'calculus', 'multivariable calculus', 'differential calculus', 'integral calculus',
    'linear algebra', 'discrete mathematics', 'discrete structures', 'differential equations',
    'ordinary differential equations', 'partial differential equations',
    'probability', 'statistics', 'probability and statistics', 'business statistics',
    'numerical methods', 'numerical analysis', 'complex analysis', 'optimization',
    'operations research', 'graph theory', 'abstract algebra', 'real analysis',

    # Engineering (Core Branches)
    'btech', 'b.tech', 'mtech', 'm.tech', 'be', 'b.e', 'me', 'm.e', 'bca', 'mca',
    'bsc computer science', 'b.sc cs', 'bsc it', 'b.sc it', 'information technology',
    'computer science', 'computer engineering', 'software engineering',
    'civil engineering', 'mechanical engineering', 'electrical engineering',
    'electronics and communication', 'electronics and communication engineering', 'ece',
    'electrical and electronics engineering', 'eee', 'chemical engineering', 'aerospace engineering',
    'basic electrical engineering', 'bee', 'electronic devices and circuits', 'edc',
    'digital electronics', 'de', 'analog electronics', 'signals and systems', 'control systems',
    'vlsi', 'vlsi design', 'power systems', 'electromagnetic theory',
    'engineering mechanics', 'mechanics', 'thermodynamics', 'fluid mechanics',
    'strength of materials', 'som', 'kinematics', 'heat transfer', 'manufacturing processes',
    'engineering graphics', 'engineering drawing', 'engineering design', 'cad', 'autocad',

    # Science & Natural Sciences
    'bsc', 'b.sc', 'msc', 'm.sc', 'physics', 'applied physics', 'engineering physics',
    'quantum physics', 'quantum mechanics', 'solid state physics', 'optics', 'electromagnetism',
    'chemistry', 'applied chemistry', 'engineering chemistry', 'organic chemistry',
    'inorganic chemistry', 'physical chemistry', 'biochemistry',
    'biology', 'biotechnology', 'zoology', 'botany', 'microbiology', 'genetics',
    'environmental science', 'environmental studies', 'evs', 'ecology', 'disaster management',

    # Business, Commerce & Management
    'bba', 'mba', 'bcom', 'b.com', 'mcom', 'm.com', 'ca', 'cfa', 'accounting',
    'financial accounting', 'cost accounting', 'management accounting',
    'finance', 'corporate finance', 'financial management', 'marketing', 'marketing management',
    'human resource management', 'hrm', 'business analytics', 'supply chain management',
    'operations management', 'strategic management', 'principles of management',
    'organizational behavior', 'project management', 'entrepreneurship',
    'microeconomics', 'macroeconomics', 'economics', 'econometrics', 'business economics',

    # Law & Legal Studies
    'law', 'llb', 'll.b', 'llm', 'll.m', 'bachelor of laws', 'master of laws',
    'juris doctor', 'jd', 'ballb', 'ba llb', 'bba llb', 'b.a. ll.b', 'bba. ll.b',
    'jurisprudence', 'constitutional law', 'criminal law', 'corporate law', 'cyber law',
    'tort law', 'family law', 'international law', 'commercial law', 'tax law',
    'labor law', 'environmental law', 'intellectual property law', 'criminology',

    # Medical, Healthcare & Life Sciences
    'mbbs', 'm.b.b.s', 'md', 'ms', 'bds', 'm.d.', 'm.s.', 'bpharm', 'b.pharm',
    'mpharm', 'm.pharm', 'bsc nursing', 'b.sc nursing', 'nursing', 'physiotherapy',
    'bpt', 'bhms', 'bams', 'medicine', 'surgery', 'anatomy', 'physiology',
    'pharmacology', 'pathology', 'pediatrics', 'cardiology', 'neurology',
    'immunology', 'epidemiology',

    # Arts, Humanities & Languages
    'ba', 'b.a', 'ma', 'm.a', 'english', 'english literature', 'history',
    'world history', 'ancient history', 'political science', 'sociology', 'psychology',
    'philosophy', 'linguistics', 'journalism', 'mass communication', 'public administration',
    'international relations', 'fine arts', 'literature', 'technical writing',
    'communication skills', 'professional communication', 'business communication',
    'french', 'german', 'spanish', 'sanskrit', 'hindi',

    # Aptitude, Placement & Competitive Exams
    'aptitude', 'quantitative aptitude', 'logical reasoning', 'verbal ability',
    'analytical skills', 'pea 305', 'pea 306', 'pea 307', 'pea305', 'pea306', 'pea307',
    'crt', 'placement preparation', 'soft skills', 'critical thinking'
}

# Recognized academic modifiers / prefixes / suffixes
ACADEMIC_MODIFIERS = {
    'bachelor', 'bachelors', 'master', 'masters', 'doctor', 'doctorate', 'phd', 'ph.d',
    'diploma', 'certificate', 'studies', 'study', 'system', 'systems', 'theory',
    'principles', 'fundamentals', 'introduction', 'intro', 'advanced', 'applied',
    'modern', 'classical', 'engineering', 'science', 'management', 'analysis',
    'design', 'laboratory', 'lab', 'practicum', 'methodology', 'methods', 'research',
    'seminar', 'workshop', 'foundations', 'topics', 'elective', 'honours', 'honors'
}

# Negative colloquial / junk / placeholder words that are clearly NOT academic courses
JUNK_WORDS = {
    'hello', 'world', 'test', 'testing', 'sample', 'dummy', 'foo', 'bar', 'baz',
    'blah', 'random', 'fake', 'garbage', 'nothing', 'stuff', 'xxx', 'yyy', 'zzz',
    'hey', 'hi', 'bye', 'good', 'bad', 'yes', 'no', 'ok', 'okay', 'cool', 'nice',
    'whatever', 'temp', 'idk', 'lol', 'lmao', 'whoami', 'admin', 'root', 'asdf',
    'qwerty', 'keyboard', 'typing', 'something', 'anything', 'nope', 'yep'
}


def basic_input_validation(name):
    """
    Performs deterministic sanity checks:
    - Rejects empty, whitespace-only
    - Rejects excessively long (>150)
    - Rejects numeric-only or special-symbols-only
    - Rejects keyboard mashing (asdfgh, qwertyuiop)
    - Rejects repetitive characters (aaaa, 1111)
    - Rejects pure colloquial junk phrases
    Returns: (is_valid: bool, error_message: str)
    """
    if not name or not isinstance(name, str):
        return False, "Course name cannot be empty."

    cleaned = name.strip()

    if len(cleaned) < 2:
        return False, "Course name is too short. Please enter a valid course title (at least 2 characters, e.g. 'Law', 'CS', 'AI')."

    if len(cleaned) > 150:
        return False, "Course name exceeds the 150-character limit. Please enter a concise course title."

    # Pure numbers or special symbols only
    if re.match(r'^[0-9\W_]+$', cleaned):
        return False, "Invalid course name. Course title cannot consist only of numbers or special symbols."

    cleaned_lower = cleaned.lower()

    # Check for consecutive keyboard mash patterns (consecutive keys on QWERTY keyboard)
    keyboard_sequences = [
        'asdf', 'sdfg', 'dfgh', 'fghj', 'ghjk', 'hjkl',
        'qwer', 'wert', 'erty', 'rtyu', 'tyui', 'yuio', 'uiop',
        'zxcv', 'xcvb', 'cvbn', 'vbnm',
        'lkjh', 'kjhg', 'jhgf', 'hgfd', 'gfds', 'fdsa',
        'poiu', 'oiuy', 'iuyt', 'uytr', 'ytre', 'trew', 'rewq'
    ]
    for seq in keyboard_sequences:
        if seq in cleaned_lower:
            return False, f"Invalid keyboard mash detected ('{seq}'). Please enter an authentic academic course title."

    # Repetitive characters: 4+ identical characters in a row (e.g. 'aaaa', 'zzzz', '1111')
    if re.search(r'(.)\1{3,}', cleaned_lower):
        return False, "Invalid repetitive characters detected in course name. Please enter a legitimate academic course."

    # Unnatural consonant clusters: 6+ consonants in a row (e.g. 'bcdfghjkl')
    if re.search(r'[bcdfghjklmnpqrstvwxz]{6,}', cleaned_lower):
        return False, "Invalid course title containing unnatural consonant clusters. Please enter a real academic course."

    # Extract alphabetical words
    words = re.findall(r'[a-zA-Z0-9]+', cleaned_lower)
    if not words:
        return False, "Course name must contain valid alphanumeric words."

    # Check if input consists entirely of junk / placeholder words
    alpha_words = [w for w in words if w.isalpha()]
    if alpha_words and all(w in JUNK_WORDS for w in alpha_words):
        return False, f"'{cleaned}' is a colloquial or placeholder phrase, not an academic course. Please enter a legitimate course title."

    # Vowel ratio check for words longer than 6 letters
    for w in alpha_words:
        if len(w) >= 7:
            vowels = [c for c in w if c in 'aeiouy']
            if len(vowels) / len(w) < 0.14:
                return False, f"'{w}' does not appear to be a legitimate educational or language word. Please enter a valid course name."

    return True, ""


def check_existing_and_catalog(name):
    """
    Checks if the course title is already established:
    1. Direct or normalized match in standard degree / discipline catalog
    2. Case-insensitive match against existing Subject records in database
    3. Previous CourseVerification record with 'valid', 'admin_verified', or 'student_confirmed'
    4. University course code pattern (e.g., CS201, PEA305, LAW-101)
    Returns: (matched: bool, source: str)
    """
    cleaned = name.strip()
    norm = normalize_course_name(cleaned)
    lower = cleaned.lower()

    # 1. Check Standard Degree & Discipline Catalog
    if norm in RECOGNIZED_DEGREES_AND_TITLES or lower in RECOGNIZED_DEGREES_AND_TITLES:
        return True, "degree_catalog"

    # Handle common symbol replacements (e.g., C++ -> cpp, C# -> csharp)
    symbol_normalized = re.sub(r'\++', 'pp', lower).replace('#', 'sharp')
    if symbol_normalized in RECOGNIZED_DEGREES_AND_TITLES:
        return True, "degree_catalog"

    # Also check if any catalog degree is present as a word/phrase (e.g. "Bachelor of Laws in Human Rights", "B.Tech in Artificial Intelligence")
    for deg in RECOGNIZED_DEGREES_AND_TITLES:
        if len(deg) >= 3:
            pattern = r'\b' + re.escape(deg) + r'\b'
            if re.search(pattern, lower):
                return True, "degree_catalog"

    # 2. Check Course Code Pattern (e.g., CS201, CSE401, PEA 305, LAW101, MTH-202)
    if re.search(r'^[a-zA-Z]{2,5}\s*[-_]?\s*\d{2,4}', cleaned):
        return True, "course_code"

    # 3. Check Database: Existing Subjects
    try:
        from curriculum.models import Subject
        if Subject.objects.filter(name__iexact=cleaned).exists():
            return True, "database_match"
    except Exception:
        pass

    # 4. Check Database: Previous CourseVerification records
    try:
        from curriculum.models import CourseVerification
        if CourseVerification.objects.filter(
            normalized_name=norm,
            status__in=['valid', 'admin_verified', 'student_confirmed']
        ).exists():
            return True, "database_match"
    except Exception:
        pass

    return False, ""


def run_ai_course_verification(name):
    """
    Invokes LLM (e.g., OpenAI gpt-4o-mini) to evaluate uncommon, newly introduced,
    or specialized university course names.
    Returns: (status: str, confidence: float, reason: str)
    status can be 'valid', 'uncertain', or 'invalid'.
    """
    openai_key = os.getenv("OPENAI_API_KEY", "") or getattr(settings, 'OPENAI_API_KEY', '')
    if not openai_key:
        return None  # AI not configured; caller will fallback to heuristic

    try:
        import openai
        client = openai.OpenAI(api_key=openai_key)
        prompt = (
            f"You are a university academic registrar evaluating a course title: '{name}'.\n"
            "Determine if this represents a plausible, legitimate academic course, university degree, educational elective, or vocational curriculum (even if newly introduced or specialized).\n"
            "Classify as one of:\n"
            "- 'valid': Clearly a recognized or plausible academic subject, discipline, or course.\n"
            "- 'uncertain': Novel, highly niche, interdisciplinary, or university-specific, but not obvious nonsense.\n"
            "- 'invalid': Obvious gibberish, offensive, commercial product, personal name, or completely unrelated to education.\n\n"
            "Respond strictly in valid JSON format:\n"
            "{\"classification\": \"valid\" | \"uncertain\" | \"invalid\", \"confidence\": 0.0 to 1.0, \"reason\": \"short concise explanation\"}"
        )
        res = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a university academic registrar reviewing course titles. Output JSON only."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.0
        )
        data = json.loads(res.choices[0].message.content)
        classification = data.get("classification", "valid").lower().strip()
        confidence = float(data.get("confidence", 0.85))
        reason = data.get("reason", "")
        if classification not in ['valid', 'uncertain', 'invalid']:
            classification = 'uncertain'
        return classification, confidence, reason
    except Exception as e:
        return None  # Fallback to heuristic on network or API failure


def run_heuristic_course_verification(name):
    """
    Intelligent heuristic classifier for unfamiliar courses when AI API is unavailable.
    Evaluates:
    - Presence of educational modifiers (e.g., 'Principles of...', 'Introduction to...', '...Studies')
    - Academic abbreviations and standard discipline acronyms
    - Title casing and grammatical cadence
    - Plausible word structures
    Returns: (status: str, confidence: float, reason: str)
    """
    cleaned = name.strip()
    lower = cleaned.lower()
    words = re.findall(r'[a-zA-Z0-9+#]+', lower)

    if not words:
        return 'invalid', 0.1, "Course name contains no alphabetic words."

    # Direct catalog or symbol check
    if lower in RECOGNIZED_DEGREES_AND_TITLES:
        return 'valid', 1.0, f"Matched verified academic discipline or course title '{cleaned}'."

    # Check for presence of academic modifiers or degree terms
    has_academic_modifier = any(w in ACADEMIC_MODIFIERS for w in words)
    has_degree_keyword = any(w in RECOGNIZED_DEGREES_AND_TITLES for w in words)

    if (has_academic_modifier or has_degree_keyword) and len(words) >= 1:
        return 'valid', 0.90, "Contains recognized academic disciplines or structural terms."

    # Recognized short academic acronyms (e.g., DSA, OS, CN, TOC, COA, BEE, WT, OOP, AI, ML)
    if (cleaned.isupper() or len(words) == 1) and 2 <= len(cleaned) <= 6:
        clean_alpha = re.sub(r'[^a-zA-Z0-9]', '', lower)
        if clean_alpha in RECOGNIZED_DEGREES_AND_TITLES:
            return 'valid', 0.95, f"Matched academic course abbreviation '{cleaned}'."
        if cleaned.isupper() and clean_alpha not in JUNK_WORDS:
            return 'valid', 0.85, f"Recognized academic course abbreviation '{cleaned}'."

    # Multi-word plausible title (e.g., "Space Mining Law", "Drone Robotics Ethics", "Digital Agriculture")
    if len(words) >= 2 and all(len(w) >= 2 and (w not in JUNK_WORDS) for w in words):
        return 'uncertain', 0.75, f"'{cleaned}' appears plausible but is not currently indexed in our standard academic catalog."

    # Single-word inputs: if >= 3 characters and not junk, allow student confirmation
    if len(words) == 1:
        w = words[0]
        if len(w) >= 3 and w not in JUNK_WORDS:
            return 'uncertain', 0.65, f"'{cleaned}' is an uncommon course name. Please confirm if this is an authentic academic course."
        return 'invalid', 0.20, f"'{cleaned}' is not recognized as an academic course or subject."

    return 'uncertain', 0.70, f"Unfamiliar course title '{cleaned}'."


def validate_academic_course(name, user=None, confirm_uncertain=False, subject=None):
    """
    Comprehensive, flexible course validation engine:
    1. Basic input validation (sanitization, length, formatting, anti-gibberish)
    2. Case-insensitive lookup against catalog and existing records
    3. AI / Plausibility verification for unfamiliar courses
    4. Supports student confirmation for uncertain courses and logs unverified records

    Returns: CourseValidationResult
    """
    # 1. Basic Sanity Check
    is_basic_valid, basic_err = basic_input_validation(name)
    if not is_basic_valid:
        return CourseValidationResult(
            is_valid=False,
            status='invalid',
            message=basic_err,
            confidence=0.0,
            is_uncertain=False,
            verification_source='basic_validation'
        )

    cleaned = name.strip()
    norm = normalize_course_name(cleaned)

    # 2. Check Existing Database & Standard Catalog
    catalog_matched, catalog_source = check_existing_and_catalog(cleaned)
    if catalog_matched:
        # Record / update verification record if needed
        try:
            from curriculum.models import CourseVerification
            record, _ = CourseVerification.objects.update_or_create(
                normalized_name=norm,
                defaults={
                    'course_name': cleaned,
                    'status': 'valid',
                    'confidence_score': 1.0,
                    'verification_source': catalog_source,
                    'reason': f"Matched verified academic catalog ({catalog_source}).",
                    'user': user if isinstance(user, User) else None,
                    'subject': subject
                }
            )
        except Exception:
            record = None

        return CourseValidationResult(
            is_valid=True,
            status='valid',
            message="",
            confidence=1.0,
            is_uncertain=False,
            verification_source=catalog_source,
            record=record
        )

    # 3. AI Verification for Unfamiliar Courses
    ai_outcome = run_ai_course_verification(cleaned)
    if ai_outcome:
        status, confidence, reason = ai_outcome
        source = 'ai'
    else:
        # Heuristic fallback
        status, confidence, reason = run_heuristic_course_verification(cleaned)
        source = 'heuristic'

    # 4. Handle Outcomes
    if status == 'valid':
        try:
            from curriculum.models import CourseVerification
            record, _ = CourseVerification.objects.update_or_create(
                normalized_name=norm,
                defaults={
                    'course_name': cleaned,
                    'status': 'valid',
                    'confidence_score': confidence,
                    'verification_source': source,
                    'reason': reason,
                    'user': user if isinstance(user, User) else None,
                    'subject': subject
                }
            )
        except Exception:
            record = None

        return CourseValidationResult(
            is_valid=True,
            status='valid',
            message="",
            confidence=confidence,
            is_uncertain=False,
            verification_source=source,
            record=record
        )

    elif status == 'uncertain':
        # If student explicitly confirmed, accept and store as student_confirmed!
        if confirm_uncertain:
            try:
                from curriculum.models import CourseVerification
                record, _ = CourseVerification.objects.update_or_create(
                    normalized_name=norm,
                    defaults={
                        'course_name': cleaned,
                        'status': 'student_confirmed',
                        'confidence_score': confidence,
                        'verification_source': 'student',
                        'reason': f"Confirmed by student. Notes: {reason}",
                        'user': user if isinstance(user, User) else None,
                        'subject': subject
                    }
                )
            except Exception:
                record = None

            return CourseValidationResult(
                is_valid=True,
                status='student_confirmed',
                message="",
                confidence=confidence,
                is_uncertain=False,
                verification_source='student',
                record=record
            )
        else:
            # Requires student confirmation
            try:
                from curriculum.models import CourseVerification
                record, _ = CourseVerification.objects.update_or_create(
                    normalized_name=norm,
                    defaults={
                        'course_name': cleaned,
                        'status': 'uncertain',
                        'confidence_score': confidence,
                        'verification_source': source,
                        'reason': reason,
                        'user': user if isinstance(user, User) else None,
                        'subject': subject
                    }
                )
            except Exception:
                record = None

            msg = reason or f"'{cleaned}' is an unfamiliar or newly introduced course title."
            return CourseValidationResult(
                is_valid=False,
                status='uncertain',
                message=msg,
                confidence=confidence,
                is_uncertain=True,
                verification_source=source,
                record=record
            )

    else:  # status == 'invalid'
        msg = reason or f"'{cleaned}' does not match recognized educational or academic subjects."
        return CourseValidationResult(
            is_valid=False,
            status='invalid',
            message=msg,
            confidence=confidence,
            is_uncertain=False,
            verification_source=source
        )


def validate_academic_subject_name(name, user=None, confirm_uncertain=False):
    """
    Legacy wrapper for validate_academic_course.
    Provides complete backwards-compatibility for existing call-sites expecting (is_valid, error_message).
    """
    res = validate_academic_course(name, user=user, confirm_uncertain=confirm_uncertain)
    return res.is_valid, res.message
