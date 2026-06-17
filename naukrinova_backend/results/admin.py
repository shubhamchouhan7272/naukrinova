from django.contrib import admin
from django.utils.html import format_html

from .models import Result


@admin.register(Result)
class ResultAdmin(admin.ModelAdmin):
    list_display = [
        'result_title_with_icon',
        'category',
        'organization',
        'release_date_formatted',
        'result_type',
        'status',
        'link_status',
    ]
    list_filter = [
        'category',
        'result_type',
        'status',
        'release_date',
    ]
    search_fields = [
        'title',
        'organization',
        'category',
    ]
    ordering = ['-release_date']
    date_hierarchy = 'release_date'
    list_per_page = 25
    list_max_show_all = 100
    readonly_fields = [
        'preview_result',
        'result_summary',
    ]

    fieldsets = (
        ('Result Information', {
            'fields': (
                'title',
                'category',
                'organization',
                'total_posts',
                'result_summary',
            ),
            'classes': ('wide', 'extrapretty'),
            'description': 'Result details and overview',
        }),
        ('Release Information', {
            'fields': ('release_date', 'result_type', 'status'),
            'classes': ('wide',),
        }),
        ('Result Links', {
            'fields': ('official_link', 'pdf_link', 'cutoff_link', 'preview_result'),
            'classes': ('wide',),
        }),
    )

    def result_title_with_icon(self, obj):
        return format_html('<strong>{}</strong>', obj.title)

    result_title_with_icon.short_description = 'Result Title'
    result_title_with_icon.admin_order_field = 'title'

    def release_date_formatted(self, obj):
        from datetime import date

        today = date.today()
        days_since = (today - obj.release_date).days

        if days_since < 0:
            return format_html(
                '<span class="badge badge-warning">Releasing in {} days</span>',
                abs(days_since),
            )
        if days_since == 0:
            return format_html(
                '<span class="badge badge-success">Released today</span>'
            )

        return format_html(
            '<span class="badge badge-info">{}</span>',
            obj.release_date.strftime('%d %b, %Y'),
        )

    release_date_formatted.short_description = 'Release Date'
    release_date_formatted.admin_order_field = 'release_date'

    def link_status(self, obj):
        result_link = obj.official_link or obj.pdf_link
        if not result_link:
            return format_html('<span class="badge badge-light">Not available</span>')

        label = 'View PDF' if result_link.endswith('.pdf') else 'Open Link'
        return format_html(
            '<a href="{}" target="_blank" class="badge badge-success" '
            'style="text-decoration: none; padding: 5px 10px;">{}</a>',
            result_link,
            label,
        )

    link_status.short_description = 'Link'

    def preview_result(self, obj):
        result_link = obj.official_link or obj.pdf_link
        if not result_link:
            return format_html(
                '<p class="text-muted">Result link will be available after release</p>'
            )

        label = 'View PDF' if result_link.endswith('.pdf') else 'Open Link'
        return format_html(
            '<a href="{}" target="_blank" class="btn btn-sm btn-outline-success">'
            '{}</a>',
            result_link,
            label,
        )

    preview_result.short_description = 'Preview'

    def result_summary(self, obj):
        return format_html(
            """
            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px;">
                <p><strong>Title:</strong> {}</p>
                <p><strong>Category:</strong> {}</p>
                <p><strong>Organization:</strong> {}</p>
                <p><strong>Release Date:</strong> {}</p>
            </div>
            """,
            obj.title,
            obj.category,
            obj.organization or 'Not set',
            obj.release_date.strftime('%d %b, %Y'),
        )

    result_summary.short_description = 'Summary'

    class Media:
        css = {
            'all': ('admin/css/jazzmin_custom.css',)
        }
        js = ('admin/js/result_admin.js',)
