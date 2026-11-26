from django import forms
from .models import StudentAvailability, TimetableSlot
from curriculum.models import Topic


class StudentAvailabilityForm(forms.ModelForm):
    class Meta:
        model = StudentAvailability
        fields = ['day_of_week', 'start_time', 'end_time', 'label', 'is_active']
        widgets = {
            'day_of_week': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'start_time': forms.TimeInput(attrs={'type': 'time', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'end_time': forms.TimeInput(attrs={'type': 'time', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'label': forms.TextInput(attrs={'placeholder': 'e.g. Morning Study Block', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'is_active': forms.CheckboxInput(attrs={'class': 'h-5 w-5 text-indigo-600 rounded focus:ring-indigo-500'}),
        }


class TimetableSlotForm(forms.ModelForm):
    class Meta:
        model = TimetableSlot
        fields = ['subject', 'topic', 'day_of_week', 'start_time', 'end_time', 'session_type', 'status']
        widgets = {
            'subject': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'topic': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'day_of_week': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'start_time': forms.TimeInput(attrs={'type': 'time', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'end_time': forms.TimeInput(attrs={'type': 'time', 'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'session_type': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'status': forms.Select(attrs={'class': 'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        }

    def __init__(self, *args, **kwargs):
        user = kwargs.pop('user', None)
        super().__init__(*args, **kwargs)
        if user:
            self.fields['subject'].queryset = user.subjects.all()
            self.fields['topic'].queryset = Topic.objects.filter(chapter__subject__user=user)
