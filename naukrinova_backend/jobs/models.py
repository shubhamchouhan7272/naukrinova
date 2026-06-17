import os
from html import unescape
from datetime import timedelta

import bleach
from bleach.css_sanitizer import CSSSanitizer
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify
from django_ckeditor_5.fields import CKEditor5Field


def validate_short_notification(value):
    ext = os.path.splitext(value.name)[1].lower()
    if ext not in ['.jpg', '.jpeg', '.pdf']:
        raise ValidationError('Only JPG, JPEG, and PDF files are allowed.')
    if value.size > 5 * 1024 * 1024:
        raise ValidationError('File size must not exceed 5MB.')


def validate_banner_image(value):
    ext = os.path.splitext(value.name)[1].lower()
    if ext not in ['.jpg', '.jpeg', '.png']:
        raise ValidationError('Only JPG, JPEG, PNG files are allowed.')
    if value.size > 2 * 1024 * 1024:
        raise ValidationError('Banner image must not exceed 2MB.')


RICH_TEXT_FIELDS = [
    'summary',
    'application_fee',
    'age_limit',
    'educational_qualification',
    'how_to_apply',
    'selection_process',
]

ALLOWED_RICH_TEXT_TAGS = [
    'p', 'b', 'i', 'u', 'strong', 'em', 'ul', 'ol', 'li',
    'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'table', 'thead', 'tbody',
    'tfoot', 'tr', 'td', 'th', 'caption', 'figure', 'figcaption',
    'span', 'br', 'strike', 's', 'blockquote', 'sub', 'sup',
]

ALLOWED_RICH_TEXT_ATTRS = {
    'a': ['href', 'title', 'target', 'rel'],
    'td': ['colspan', 'rowspan', 'style'],
    'th': ['colspan', 'rowspan', 'style'],
    'table': ['style'],
    '*': ['class', 'style'],
}

RICH_TEXT_CSS_SANITIZER = CSSSanitizer(
    allowed_css_properties=[
        'color',
        'background-color',
        'text-align',
        'font-size',
        'font-family',
        'font-weight',
        'font-style',
        'text-decoration',
        'vertical-align',
        'width',
        'height',
    ],
)


VACANCY_COLUMN_CHOICES = [
    ('post_name', 'Post Name'),
    ('category', 'Category'),
    ('number_of_posts', 'No. of Post'),
    ('ur', 'UR'),
    ('obc', 'OBC'),
    ('sc', 'SC'),
    ('st', 'ST'),
    ('ews', 'EWS'),
    ('ph', 'PH/PWD'),
    ('salary', 'Salary'),
]

DEFAULT_VACANCY_COLUMNS = ['post_name', 'category', 'number_of_posts']


def default_vacancy_columns():
    return DEFAULT_VACANCY_COLUMNS.copy()


class Job(models.Model):
    QUALIFICATION_CHOICES = [
        ('8th', '8th Pass'),
        ('10th', '10th Pass'),
        ('12th', '12th Pass'),
        ('graduate', 'Graduate'),
        ('btech', 'B.Tech'),
        ('mtech', 'M.Tech'),
    ]
    JOB_TYPE_CHOICES = [
        ('permanent', 'Permanent'),
        ('temporary', 'Temporary'),
        ('contract', 'Contract'),
        ('deputation', 'Deputation'),
    ]
    CATEGORY_CHOICES = [
        ('central', 'Central Govt'),
        ('state', 'State Govt'),
        ('psu', 'PSU'),
        ('bank', 'Bank'),
        ('railway', 'Railway'),
        ('defence', 'Defence'),
        ('other', 'Other'),
    ]
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('scheduled', 'Scheduled'),
    ]
    APPLICATION_MODE_CHOICES = [
        ('online', 'Online'),
        ('offline', 'Offline'),
        ('both', 'Both'),
    ]

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, blank=True, db_index=True, help_text="Auto-generated from title. Used in URL.")
    department = models.CharField(max_length=100)
    location = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True, null=True, help_text="State or Union Territory")
    qualification = models.CharField(max_length=20, choices=QUALIFICATION_CHOICES)
    job_type = models.CharField(max_length=20, choices=JOB_TYPE_CHOICES, blank=True, null=True, help_text="Type of job posting")
    job_category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, blank=True, null=True, help_text="Government category")
    salary_pay_scale = models.CharField(max_length=255, blank=True, null=True, help_text="Salary range or pay scale (e.g. Rs. 25,000 - 80,000)")
    last_date = models.DateField()
    apply_link = models.URLField()
    summary = CKEditor5Field(config_name='default', blank=True, null=True, help_text="Brief description about the job posting")
    organization_name = models.CharField(max_length=255, blank=True, null=True, help_text="Recruiting organization or commission name")
    advertisement_number = models.CharField(max_length=100, blank=True, null=True, help_text="Official advertisement or notification number")
    total_posts = models.CharField(max_length=100, blank=True, null=True, help_text="Total number of posts or vacancies")
    application_start_date = models.DateField(blank=True, null=True, help_text="Application start date")
    fee_payment_last_date = models.DateField(blank=True, null=True, help_text="Fee payment last date")
    exam_date = models.DateField(blank=True, null=True, help_text="Exam date")
    admit_card_date = models.DateField(blank=True, null=True, help_text="Admit card release date")
    result_date = models.DateField(blank=True, null=True, help_text="Result announcement date")
    interview_date = models.DateField(blank=True, null=True, help_text="Interview date")
    document_verification_date = models.DateField(blank=True, null=True, help_text="Document verification date")
    short_notification = models.FileField(upload_to='short_notifications/', validators=[validate_short_notification], blank=True, null=True, help_text="Upload short notification (JPG/JPEG/PDF). Max 5MB.")
    job_banner = models.ImageField(upload_to='job_banners/', validators=[validate_banner_image], blank=True, null=True, help_text="Job banner/thumbnail (JPG/PNG). Max 2MB. Recommended: 1200x630px")
    application_mode = models.CharField(max_length=10, choices=APPLICATION_MODE_CHOICES, blank=True, null=True, help_text="Mode of application")
    required_documents = models.TextField(blank=True, null=True, help_text="Comma-separated required documents list")
    application_fee = CKEditor5Field(config_name='default', blank=True, null=True, help_text="Application fee details")
    age_limit = CKEditor5Field(config_name='default', blank=True, null=True, help_text="Age limit and relaxation details")
    vacancy_details = models.TextField(blank=True, null=True, help_text="Vacancy details by post, category, or department")
    vacancy_visible_columns = models.JSONField(
        default=default_vacancy_columns,
        blank=True,
        help_text="Choose which vacancy table columns should appear on the frontend.",
    )
    educational_qualification = CKEditor5Field(config_name='default', blank=True, null=True, help_text="Detailed educational qualification")
    physical_standard = models.TextField(blank=True, null=True, help_text="Physical standard details, if applicable")
    physical_efficiency_test = models.TextField(blank=True, null=True, help_text="Physical efficiency test details, if applicable")
    how_to_apply = CKEditor5Field(config_name='default', blank=True, null=True, help_text="How to apply instructions")
    selection_process = CKEditor5Field(config_name='default', blank=True, null=True, help_text="Selection process details")
    official_website = models.URLField(blank=True, null=True, help_text="Official website or source URL")
    notification_pdf = models.FileField(upload_to='notifications/', blank=True, null=True, help_text="Upload PDF notification document")
    notification_url = models.URLField(blank=True, null=True, help_text="Or paste URL of notification PDF/webpage (if no PDF file)")
    meta_title = models.CharField(max_length=160, blank=True, null=True, help_text="SEO meta title (max 160 chars)")
    meta_description = models.TextField(blank=True, null=True, help_text="SEO meta description")
    meta_keywords = models.CharField(max_length=255, blank=True, null=True, help_text="Comma-separated SEO keywords")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft', help_text="Publishing status")
    publish_datetime = models.DateTimeField(blank=True, null=True, help_text="Schedule publish date and time (for Scheduled status)")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='jobs_created')

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    @property
    def selected_vacancy_columns(self):
        if isinstance(self.vacancy_visible_columns, list):
            return self.vacancy_visible_columns
        return default_vacancy_columns()

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = self._generate_unique_slug()
        for field in RICH_TEXT_FIELDS:
            val = getattr(self, field)
            if val:
                setattr(
                    self,
                    field,
                    bleach.clean(
                        unescape(val),
                        tags=ALLOWED_RICH_TEXT_TAGS,
                        attributes=ALLOWED_RICH_TEXT_ATTRS,
                        css_sanitizer=RICH_TEXT_CSS_SANITIZER,
                    ),
                )
        super().save(*args, **kwargs)

    def _generate_unique_slug(self):
        base_slug = slugify(self.title)[:230] or "job"
        slug = base_slug
        counter = 2
        jobs = Job.objects.all()

        if self.pk:
            jobs = jobs.exclude(pk=self.pk)

        while jobs.filter(slug=slug).exists():
            suffix = f"-{counter}"
            slug = f"{base_slug[:255 - len(suffix)]}{suffix}"
            counter += 1

        return slug

    @property
    def is_new(self):
        return timezone.now() - self.created_at <= timedelta(days=7)

    @property
    def is_ending_soon(self):
        return self.last_date - timezone.now().date() <= timedelta(days=4) and self.last_date >= timezone.now().date()

    @property
    def badge(self):
        if self.is_new:
            return 'NEW'
        elif self.is_ending_soon:
            return 'ENDING SOON'
        return None


class JobVacancyDetail(models.Model):
    job = models.ForeignKey(Job, related_name='vacancy_table', on_delete=models.CASCADE)
    order = models.PositiveIntegerField(default=0)
    post_name = models.CharField(max_length=255, blank=True)
    category = models.CharField(max_length=100, blank=True)
    number_of_posts = models.CharField(max_length=50, blank=True)
    ur = models.CharField(max_length=20, blank=True, verbose_name="UR")
    obc = models.CharField(max_length=20, blank=True, verbose_name="OBC")
    sc = models.CharField(max_length=20, blank=True, verbose_name="SC")
    st = models.CharField(max_length=20, blank=True, verbose_name="ST")
    ews = models.CharField(max_length=20, blank=True, verbose_name="EWS")
    ph = models.CharField(max_length=20, blank=True, verbose_name="PH/PWD")
    salary = models.CharField(max_length=100, blank=True, help_text="Pay scale for this post")

    class Meta:
        ordering = ['order', 'id']
        verbose_name = 'Vacancy row'
        verbose_name_plural = 'Vacancy rows'

    def __str__(self):
        return f"{self.job.title} - {self.category or self.post_name}"


class JobPhysicalStandard(models.Model):
    job = models.ForeignKey(Job, related_name='physical_standard_table', on_delete=models.CASCADE)
    order = models.PositiveIntegerField(default=0)
    category = models.CharField(max_length=150, blank=True)
    height = models.CharField(max_length=100, blank=True)
    chest = models.CharField(max_length=100, blank=True)
    weight = models.CharField(max_length=100, blank=True)
    run_distance = models.CharField(max_length=50, blank=True, help_text="e.g. 1600m, 5km")
    run_time = models.CharField(max_length=50, blank=True, help_text="e.g. 6 minutes")

    class Meta:
        ordering = ['order', 'id']
        verbose_name = 'Physical standard row'
        verbose_name_plural = 'Physical standard rows'

    def __str__(self):
        return f"{self.job.title} - {self.category}"


class JobPhysicalEfficiency(models.Model):
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('both', 'Both'),
    ]

    job = models.ForeignKey(Job, related_name='physical_efficiency_table', on_delete=models.CASCADE)
    order = models.PositiveIntegerField(default=0)
    test_name = models.CharField(max_length=150, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True)
    details = models.TextField(blank=True)
    unit = models.CharField(max_length=30, blank=True, help_text="e.g. km, minutes, meters")

    class Meta:
        ordering = ['order', 'id']
        verbose_name = 'Physical efficiency row'
        verbose_name_plural = 'Physical efficiency rows'

    def __str__(self):
        return f"{self.job.title} - {self.test_name}"
