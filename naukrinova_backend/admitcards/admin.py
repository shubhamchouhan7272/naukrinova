from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Q
from .models import AdmitCard


@admin.register(AdmitCard)
class AdmitCardAdmin(admin.ModelAdmin):
    list_display = [
        'exam_name_with_icon',
        'date_formatted',
        'status',
        'download_status',
    ]
    
    list_filter = [
        'status',
        'date',
    ]
    
    search_fields = [
        'exam_name',
    ]
    
    ordering = ['-date']
    date_hierarchy = 'date'
    list_per_page = 25
    list_editable = ['status']
    list_max_show_all = 100
    
    readonly_fields = [
        'preview_link',
        'admit_card_summary',
    ]

    fieldsets = (
        ('📋 Exam Information', {
            'fields': ('exam_name', 'admit_card_summary'),
            'classes': ('wide', 'extrapretty'),
            'description': 'Exam details and overview',
        }),
        ('📅 Schedule & Status', {
            'fields': ('date', 'status'),
            'classes': ('wide',),
        }),
        ('📥 Download Link', {
            'fields': ('download_link', 'preview_link'),
            'classes': ('wide',),
        }),
    )

    def exam_name_with_icon(self, obj):
        """Display exam name with icon"""
        icon = '🎓'
        return format_html(
            '<strong>{} {}</strong>',
            icon,
            obj.exam_name
        )
    exam_name_with_icon.short_description = '📝 Exam Name'
    exam_name_with_icon.admin_order_field = 'exam_name'

    def date_formatted(self, obj):
        """Format date with visual indicator"""
        from datetime import date
        today = date.today()
        days_remaining = (obj.date - today).days
        
        if days_remaining < 0:
            return format_html(
                '<span class="badge badge-danger">⏰ PASSED</span>'
            )
        elif days_remaining <= 7:
            return format_html(
                '<span class="badge badge-warning">⏱ {} days</span>',
                days_remaining
            )
        else:
            return format_html(
                '<span class="badge badge-info">📅 {}</span>',
                obj.date.strftime('%d %b, %Y')
            )
    date_formatted.short_description = '📅 Exam Date'
    date_formatted.admin_order_field = 'date'

    def status_badge(self, obj):
        """Visual status badge"""
        status_config = {
            'available': {
                'color': 'success',
                'icon': '✓',
                'label': 'Available'
            },
            'coming_soon': {
                'color': 'info',
                'icon': '⏳',
                'label': 'Coming Soon'
            },
        }
        config = status_config.get(obj.status, {'color': 'secondary', 'icon': '?', 'label': 'Unknown'})
        
        return format_html(
            '<span class="badge badge-{}">{} {}</span>',
            config['color'],
            config['icon'],
            config['label']
        )
    status_badge.short_description = '🎯 Status'
    status_badge.admin_order_field = 'status'

    def download_status(self, obj):
        """Download link status"""
        if obj.download_link:
            return format_html(
                '<a href="{}" target="_blank" class="badge badge-success" style="text-decoration: none; padding: 5px 10px;">'
                '<i class="fas fa-download"></i> Download</a>',
                obj.download_link
            )
        return format_html('<span class="badge badge-light">🔒 Not Available</span>')
    download_status.short_description = '📥 Download'

    def preview_link(self, obj):
        """Preview link"""
        if obj.download_link:
            return format_html(
                '<a href="{}" target="_blank" class="btn btn-sm btn-outline-primary">'
                '<i class="fas fa-external-link-alt"></i> Open Link</a>',
                obj.download_link
            )
        return format_html('<p class="text-muted">Link will be available when status is "Available"</p>')
    preview_link.short_description = '🔗 Preview Link'

    def admit_card_summary(self, obj):
        """Quick admit card summary"""
        summary = f"""
        <div style="background: #f8f9fa; padding: 15px; border-radius: 5px;">
            <p><strong>Exam:</strong> {obj.exam_name}</p>
            <p><strong>Date:</strong> {obj.date.strftime('%d %b, %Y')}</p>
            <p><strong>Status:</strong> {obj.get_status_display()}</p>
        </div>
        """
        return format_html(summary)
    admit_card_summary.short_description = '📋 Summary'

    class Media:
        css = {
            'all': ('admin/css/jazzmin_custom.css',)
        }
        js = ('admin/js/admitcard_admin.js',)
