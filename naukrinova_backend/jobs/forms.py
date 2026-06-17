import os

from django import forms
from django.utils.text import slugify

from .models import DEFAULT_VACANCY_COLUMNS, Job, VACANCY_COLUMN_CHOICES


class JobAdminForm(forms.ModelForm):
    vacancy_visible_columns = forms.MultipleChoiceField(
        choices=VACANCY_COLUMN_CHOICES,
        required=False,
        widget=forms.CheckboxSelectMultiple,
        help_text="Select only the vacancy columns you want to show on the frontend.",
    )

    class Meta:
        model = Job
        fields = '__all__'
        widgets = {
            'application_start_date': forms.DateInput(attrs={'type': 'date'}),
            'last_date': forms.DateInput(attrs={'type': 'date'}),
            'fee_payment_last_date': forms.DateInput(attrs={'type': 'date'}),
            'exam_date': forms.DateInput(attrs={'type': 'date'}),
            'admit_card_date': forms.DateInput(attrs={'type': 'date'}),
            'result_date': forms.DateInput(attrs={'type': 'date'}),
            'interview_date': forms.DateInput(attrs={'type': 'date'}),
            'document_verification_date': forms.DateInput(attrs={'type': 'date'}),
            'publish_datetime': forms.DateTimeInput(attrs={'type': 'datetime-local'}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        selected_columns = self.instance.vacancy_visible_columns
        self.fields['vacancy_visible_columns'].initial = (
            selected_columns
            if isinstance(selected_columns, list)
            else DEFAULT_VACANCY_COLUMNS
        )

    def clean_short_notification(self):
        file = self.cleaned_data.get('short_notification')
        if file:
            ext = os.path.splitext(file.name)[1].lower()
            if ext not in ['.jpg', '.jpeg', '.pdf']:
                raise forms.ValidationError('Only JPG, JPEG, and PDF files are allowed.')
            if file.size > 5 * 1024 * 1024:
                raise forms.ValidationError('File size must not exceed 5MB.')
        return file

    def clean_job_banner(self):
        file = self.cleaned_data.get('job_banner')
        if file:
            ext = os.path.splitext(file.name)[1].lower()
            if ext not in ['.jpg', '.jpeg', '.png']:
                raise forms.ValidationError('Only JPG, JPEG, PNG files are allowed.')
            if file.size > 2 * 1024 * 1024:
                raise forms.ValidationError('File size must not exceed 2MB.')
        return file

    def clean_last_date(self):
        last_date = self.cleaned_data.get('last_date')
        if not last_date:
            raise forms.ValidationError('Last date is required.')
        return last_date

    def clean_slug(self):
        slug = self.cleaned_data.get('slug')
        title = self.cleaned_data.get('title')
        if not slug and title:
            slug = slugify(title)
        return slug

    def clean_vacancy_visible_columns(self):
        return self.cleaned_data.get('vacancy_visible_columns') or []
