from django import forms
from .models import Subject, Chapter, Topic


class SubjectForm(forms.ModelForm):
    class Meta:
        model = Subject
        fields = ['name', 'code', 'credit_hours', 'difficulty', 'importance', 'exam_date', 'color', 'target_grade', 'description']
        widgets = {
            'name': forms.TextInput(attrs={'placeholder': 'e.g. Operating Systems', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'code': forms.TextInput(attrs={'placeholder': 'e.g. CS301', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'credit_hours': forms.NumberInput(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'difficulty': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'importance': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'exam_date': forms.DateInput(attrs={'type': 'date', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'color': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'target_grade': forms.TextInput(attrs={'placeholder': 'e.g. A+', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'description': forms.Textarea(attrs={'rows': 2, 'placeholder': 'Course objectives and key topics...', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        }

    def clean_name(self):
        name = self.cleaned_data.get('name', '').strip()
        from curriculum.course_validator import validate_academic_course
        val_res = validate_academic_course(name, confirm_uncertain=True)
        if not val_res.is_valid:
            raise forms.ValidationError(val_res.message)
        return name


class ChapterForm(forms.ModelForm):
    class Meta:
        model = Chapter
        fields = ['title', 'order']
        widgets = {
            'title': forms.TextInput(attrs={'placeholder': 'e.g. Process Scheduling & Concurrency', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'order': forms.NumberInput(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        }


class TopicForm(forms.ModelForm):
    class Meta:
        model = Topic
        fields = ['title', 'estimated_minutes', 'mastery_level', 'notes']
        widgets = {
            'title': forms.TextInput(attrs={'placeholder': 'e.g. Semaphores and Mutex Locks', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'estimated_minutes': forms.NumberInput(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'mastery_level': forms.NumberInput(attrs={'min': 0, 'max': 100, 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'notes': forms.Textarea(attrs={'rows': 2, 'placeholder': 'Key concepts, reference links, formulas...', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        }
