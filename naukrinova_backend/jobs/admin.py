import os

from django.contrib import admin
from django.http import JsonResponse
from django.urls import reverse
from django.utils.html import format_html

from .forms import JobAdminForm
from .models import Job, JobPhysicalEfficiency, JobPhysicalStandard, JobVacancyDetail


class JobVacancyDetailInline(admin.TabularInline):
    model = JobVacancyDetail
    fields = (
        'order',
        'post_name',
        'category',
        'number_of_posts',
        'ur',
        'obc',
        'sc',
        'st',
        'ews',
        'ph',
        'salary',
    )
    extra = 1


class JobPhysicalStandardInline(admin.TabularInline):
    model = JobPhysicalStandard
    fields = ('order', 'category', 'height', 'chest', 'weight', 'run_distance', 'run_time')
    extra = 1


class JobPhysicalEfficiencyInline(admin.TabularInline):
    model = JobPhysicalEfficiency
    fields = ('order', 'test_name', 'gender', 'details', 'unit')
    extra = 1


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    form = JobAdminForm
    change_form_template = 'admin/jobs/job/change_form.html'
    save_on_top = True

    list_display = [
        'job_title_with_badge',
        'department',
        'location',
        'qualification',
        'last_date_formatted',
        'publishing_status',
        'notification_status',
        'created_at_formatted',
    ]
    list_filter = [
        'department',
        'qualification',
        'location',
        'job_type',
        'job_category',
        'status',
        'created_at',
    ]
    search_fields = [
        'title',
        'organization_name',
        'advertisement_number',
        'department',
        'location',
        'qualification',
        'state',
    ]
    ordering = ['-created_at']
    date_hierarchy = 'created_at'
    list_per_page = 25
    list_editable = ['qualification']
    list_max_show_all = 100
    inlines = [
        JobVacancyDetailInline,
        JobPhysicalStandardInline,
        JobPhysicalEfficiencyInline,
    ]
    readonly_fields = [
        'created_at',
        'updated_at',
        'created_by',
        'short_notification_preview',
        'banner_preview',
        'notification_preview',
    ]

    fieldsets = (
        ('Basic Information', {
            'fields': (
                'title',
                'organization_name',
                'department',
                'location',
                'state',
                'qualification',
                'job_type',
                'job_category',
                'salary_pay_scale',
                'advertisement_number',
                'total_posts',
            ),
            'classes': ('wide',),
            'description': 'Core job posting details.',
        }),
        ('Short Notification', {
            'fields': ('short_notification', 'short_notification_preview'),
            'classes': ('wide',),
            'description': 'Upload a short notification image (JPG/JPEG) or PDF. Max 5MB.',
        }),
        ('Job Summary', {
            'fields': ('summary',),
            'classes': ('wide',),
        }),
        ('Important Dates', {
            'fields': (
                'application_start_date',
                'last_date',
                'fee_payment_last_date',
                'exam_date',
                'admit_card_date',
                'result_date',
                'interview_date',
                'document_verification_date',
            ),
            'classes': ('wide',),
        }),
        ('Application & Documents', {
            'fields': (
                'apply_link',
                'official_website',
                'application_mode',
                'required_documents',
            ),
            'classes': ('wide',),
        }),
        ('Job Banner', {
            'fields': ('job_banner', 'banner_preview'),
            'classes': ('wide',),
            'description': 'Upload job thumbnail for social sharing. JPG/PNG. Max 2MB. Recommended: 1200x630px.',
        }),
        ('Detailed Recruitment Information', {
            'fields': (
                'application_fee',
                'age_limit',
                'vacancy_details',
                'vacancy_visible_columns',
                'educational_qualification',
                'physical_standard',
                'physical_efficiency_test',
            ),
            'classes': ('wide',),
            'description': 'Use the inline tables below for structured vacancy and physical test rows.',
        }),
        ('Application Process & Selection', {
            'fields': ('how_to_apply', 'selection_process'),
            'classes': ('wide',),
        }),
        ('Notification (Upload PDF or Paste URL)', {
            'fields': ('notification_pdf', 'notification_url', 'notification_preview'),
            'classes': ('wide',),
            'description': 'Upload a PDF file, paste the URL of the notification, or use both.',
        }),
        ('Metadata & SEO', {
            'fields': (
                'slug',
                'meta_title',
                'meta_description',
                'meta_keywords',
                'status',
                'publish_datetime',
            ),
            'classes': ('wide',),
        }),
        ('Audit Information', {
            'fields': ('created_by', 'created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )

    def job_title_with_badge(self, obj):
        badge_colors = {
            'NEW': 'success',
            'ENDING SOON': 'warning',
        }
        title = format_html('<strong>{}</strong>', obj.title)
        if not obj.badge:
            return title

        return format_html(
            '{} <span class="badge badge-{}" style="margin-left:8px;">{}</span>',
            title,
            badge_colors.get(obj.badge, 'info'),
            obj.badge,
        )
    job_title_with_badge.short_description = 'Job Title'
    job_title_with_badge.admin_order_field = 'title'

    def last_date_formatted(self, obj):
        from datetime import date

        days_remaining = (obj.last_date - date.today()).days
        if days_remaining < 0:
            return format_html('<span class="badge badge-danger">Closed</span>')
        if days_remaining <= 3:
            return format_html(
                '<span class="badge badge-warning">{} days left</span>',
                days_remaining,
            )
        return format_html(
            '<span class="badge badge-info">{}</span>',
            obj.last_date.strftime('%d %b, %Y'),
        )
    last_date_formatted.short_description = 'Deadline'
    last_date_formatted.admin_order_field = 'last_date'

    def publishing_status(self, obj):
        colors = {
            'draft': 'secondary',
            'published': 'success',
            'scheduled': 'info',
        }
        return format_html(
            '<span class="badge badge-{}">{}</span>',
            colors.get(obj.status, 'secondary'),
            obj.get_status_display(),
        )
    publishing_status.short_description = 'Status'
    publishing_status.admin_order_field = 'status'

    def notification_status(self, obj):
        if obj.notification_pdf:
            return format_html(
                '<a href="{}" target="_blank" class="badge badge-success" '
                'style="text-decoration:none; padding:5px 10px;">View PDF</a>',
                obj.notification_pdf.url,
            )
        if obj.notification_url:
            return format_html(
                '<a href="{}" target="_blank" class="badge badge-info" '
                'style="text-decoration:none; padding:5px 10px;">View Link</a>',
                obj.notification_url,
            )
        return format_html('<span class="badge badge-light">No Notification</span>')
    notification_status.short_description = 'Notification'

    def created_at_formatted(self, obj):
        return format_html('<small>{}</small>', obj.created_at.strftime('%d %b, %Y'))
    created_at_formatted.short_description = 'Posted On'
    created_at_formatted.admin_order_field = 'created_at'

    def short_notification_preview(self, obj):
        if obj.short_notification:
            ext = os.path.splitext(obj.short_notification.name)[1].lower()
            if ext in ['.jpg', '.jpeg']:
                return format_html(
                    '<img src="{}" style="max-height:150px; border-radius:6px;" />',
                    obj.short_notification.url,
                )
            if ext == '.pdf':
                return format_html(
                    '<a href="{}" target="_blank">View PDF Notification</a>',
                    obj.short_notification.url,
                )
        return 'No file uploaded'
    short_notification_preview.short_description = 'Preview'

    def banner_preview(self, obj):
        if obj.job_banner:
            return format_html(
                '<img src="{}" style="max-height:120px; border-radius:6px;" />',
                obj.job_banner.url,
            )
        return 'No banner uploaded'
    banner_preview.short_description = 'Banner Preview'

    def notification_preview(self, obj):
        if not obj.notification_pdf and not obj.notification_url:
            return 'No notification added yet'

        rows = []
        if obj.notification_pdf:
            rows.append(format_html(
                '<p><strong>PDF File:</strong> '
                '<a href="{}" target="_blank">Download PDF</a></p>',
                obj.notification_pdf.url,
            ))
        if obj.notification_url:
            rows.append(format_html(
                '<p><strong>Notification URL:</strong> '
                '<a href="{}" target="_blank">Open Link</a></p>'
                '<p style="font-size:12px; word-break:break-all;">{}</p>',
                obj.notification_url,
                obj.notification_url,
            ))

        return format_html(
            '<div style="background:#f8f9fa; padding:15px; border-radius:8px; '
            'border-left:4px solid #6366f1;">{}</div>',
            format_html(''.join(str(row) for row in rows)),
        )
    notification_preview.short_description = 'Notification Files'

    def save_model(self, request, obj, form, change):
        if not obj.pk:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)

    def response_add(self, request, obj, post_url_continue=None):
        if request.POST.get('_autosave'):
            return JsonResponse({'ok': True, 'id': obj.pk})
        return super().response_add(request, obj, post_url_continue)

    def response_change(self, request, obj):
        if request.POST.get('_autosave'):
            return JsonResponse({'ok': True, 'id': obj.pk})
        return super().response_change(request, obj)

    def change_view(self, request, object_id, form_url='', extra_context=None):
        extra_context = extra_context or {}
        extra_context['preview_url'] = reverse('job-preview', args=[object_id])
        return super().change_view(request, object_id, form_url, extra_context=extra_context)
