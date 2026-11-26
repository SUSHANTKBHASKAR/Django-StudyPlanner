from django import forms
from .models import StudySession
from curriculum.models import Subject, Topic


class ManualStudySessionForm(forms.ModelForm):
    class Meta:
        model = StudySession
        fields = ['subject', 'topic', 'start_time', 'duration_minutes', 'productivity_rating', 'distraction_count', 'notes']
        widgets = {
            'subject': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'topic': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'start_time': forms.DateTimeInput(attrs={'type': 'datetime-local', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'duration_minutes': forms.NumberInput(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'productivity_rating': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'distraction_count': forms.NumberInput(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'notes': forms.Textarea(attrs={'rows': 2, 'placeholder': 'What did you achieve or review in this session?', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        }

    def __init__(self, *args, **kwargs):
        user = kwargs.pop('user', None)
        super().__init__(*args, **kwargs)
        if user:
            self.fields['subject'].queryset = Subject.objects.filter(user=user)
            self.fields['topic'].queryset = Topic.objects.filter(chapter__subject__user=user)
