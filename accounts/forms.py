from django import forms
from django.contrib.auth.models import User
from .models import StudentProfile


class StudentRegistrationForm(forms.ModelForm):
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={'placeholder': 'Choose a secure password', 'class': 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'})
    )
    password_confirm = forms.CharField(
        widget=forms.PasswordInput(attrs={'placeholder': 'Confirm your password', 'class': 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        label="Confirm Password"
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password']
        widgets = {
            'username': forms.TextInput(attrs={'placeholder': 'Choose a username', 'class': 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'email': forms.EmailInput(attrs={'placeholder': 'your.email@university.edu', 'class': 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'first_name': forms.TextInput(attrs={'placeholder': 'First name', 'class': 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
            'last_name': forms.TextInput(attrs={'placeholder': 'Last name', 'class': 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none'}),
        }

    def clean(self):
        cleaned_data = super().clean()
        p1 = cleaned_data.get('password')
        p2 = cleaned_data.get('password_confirm')
        if p1 and p2 and p1 != p2:
            self.add_error('password_confirm', "Passwords do not match!")
        return cleaned_data


class StudentProfileForm(forms.ModelForm):
    academic_year = forms.ChoiceField(
        choices=[('', 'Select Academic Year (Optional)')] + StudentProfile.YEAR_CHOICES,
        required=False
    )
    semester = forms.IntegerField(
        required=False,
        min_value=1,
        max_value=12
    )
    target_gpa = forms.DecimalField(
        required=False,
        max_digits=3,
        decimal_places=2,
        min_value=0,
        max_value=10
    )

    class Meta:
        model = StudentProfile
        fields = [
            'course_name', 'institution', 'academic_year', 'semester',
            'target_gpa', 'daily_study_goal_hours', 'peak_productivity_time',
            'learning_style', 'procrastination_tendency', 'bio'
        ]
        input_classes = (
            'w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 '
            'border border-slate-300 dark:border-slate-700 rounded-xl '
            'focus:bg-white dark:focus:bg-slate-800/90 focus:ring-2 focus:ring-indigo-500/20 '
            'focus:border-indigo-600 dark:focus:border-indigo-400 text-sm transition-all outline-none'
        )
        widgets = {
            'course_name': forms.TextInput(attrs={'placeholder': 'e.g. Computer Science & Engineering (or set when creating syllabus)', 'class': input_classes}),
            'institution': forms.TextInput(attrs={'placeholder': 'e.g. Stanford University (or set when creating syllabus)', 'class': input_classes}),
            'academic_year': forms.Select(attrs={'class': input_classes}),
            'semester': forms.NumberInput(attrs={'min': 1, 'max': 12, 'placeholder': 'e.g. 1 (Optional)', 'class': input_classes}),
            'target_gpa': forms.NumberInput(attrs={'step': '0.01', 'min': 0, 'max': 10, 'placeholder': 'e.g. 3.85 (Optional)', 'class': input_classes}),
            'daily_study_goal_hours': forms.NumberInput(attrs={'step': '0.5', 'min': 0.5, 'max': 24, 'placeholder': 'e.g. 4.0', 'class': input_classes}),
            'peak_productivity_time': forms.Select(attrs={'class': input_classes}),
            'learning_style': forms.Select(attrs={'class': input_classes}),
            'procrastination_tendency': forms.Select(attrs={'class': input_classes}),
            'bio': forms.Textarea(attrs={'rows': 3, 'placeholder': 'Brief summary of your academic objectives or focus areas (Optional)...', 'class': input_classes}),
        }


class UserUpdateForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email']
        input_classes = (
            'w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 '
            'border border-slate-300 dark:border-slate-700 rounded-xl '
            'focus:bg-white dark:focus:bg-slate-800/90 focus:ring-2 focus:ring-indigo-500/20 '
            'focus:border-indigo-600 dark:focus:border-indigo-400 text-sm transition-all outline-none'
        )
        widgets = {
            'first_name': forms.TextInput(attrs={'placeholder': 'First name', 'class': input_classes}),
            'last_name': forms.TextInput(attrs={'placeholder': 'Last name', 'class': input_classes}),
            'email': forms.EmailInput(attrs={'placeholder': 'your.email@university.edu', 'class': input_classes}),
        }
