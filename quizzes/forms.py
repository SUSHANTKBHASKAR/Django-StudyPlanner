from django import forms
from .models import Flashcard, Quiz, Question
from curriculum.models import Subject, Topic


class FlashcardForm(forms.ModelForm):
    class Meta:
        model = Flashcard
        fields = ['subject', 'topic', 'front_prompt', 'back_answer']
        widgets = {
            'subject': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'topic': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'front_prompt': forms.Textarea(attrs={'rows': 3, 'placeholder': 'What is the question, definition, or formula?', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'back_answer': forms.Textarea(attrs={'rows': 3, 'placeholder': 'Detailed explanation, derivation, or answer...', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        }

    def __init__(self, *args, **kwargs):
        user = kwargs.pop('user', None)
        super().__init__(*args, **kwargs)
        if user:
            self.fields['subject'].queryset = Subject.objects.filter(user=user)
            self.fields['topic'].queryset = Topic.objects.filter(chapter__subject__user=user)
