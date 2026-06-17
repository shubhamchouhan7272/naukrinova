# NaukriNova Jazzmin Admin - Complete Code Reference

This file contains all the complete code used in the Jazzmin setup.

---

## 📋 Table of Contents

1. [settings.py - Jazzmin Configuration](#settingspy)
2. [jobs/admin.py - Job Admin Class](#jobsadminpy)
3. [admitcards/admin.py - AdmitCard Admin Class](#admitcardsadminpy)
4. [results/admin.py - Result Admin Class](#resultsadminpy)
5. [CSS Customization Guide](#css-customization)
6. [Logo & Branding](#logo--branding)

---

## settings.py

### Full JAZZMIN_SETTINGS Configuration

```python
# ========== JAZZMIN ADMIN CONFIGURATION ==========

JAZZMIN_SETTINGS = {
    # Title and branding
    "site_title": "NaukriNova Admin",
    "site_header": "NaukriNova Dashboard",
    "site_brand": "NaukriNova",
    "site_logo": "logos/logo.svg",
    "welcome_sign": "Welcome to NaukriNova Admin Dashboard 🚀",

    # Sidebar
    "show_sidebar": True,
    "navigation_expanded": True,
    "hide_apps": [],
    "hide_models": [],

    # UI Customization
    "use_icons_for_tabs": True,
    "icons": {
        "auth": "fas fa-users-cog",
        "auth.user": "fas fa-user",
        "auth.Group": "fas fa-users",
        "jobs.Job": "fas fa-briefcase",
        "jobs.job": "fas fa-briefcase",
        "admitcards.AdmitCard": "fas fa-ticket-alt",
        "admitcards.admitcard": "fas fa-ticket-alt",
        "results.Result": "fas fa-chart-line",
        "results.result": "fas fa-chart-line",
    },

    # Top menu links
    "topmenu_links": [
        {"name": "Home", "url": "/admin/", "permissions": ["auth.view_user"]},
        {
            "name": "Jobs",
            "url": "/admin/jobs/job/",
            "permissions": ["jobs.view_job"]
        },
        {
            "name": "Admit Cards",
            "url": "/admin/admitcards/admitcard/",
            "permissions": ["admitcards.view_admitcard"]
        },
        {
            "name": "Results",
            "url": "/admin/results/result/",
            "permissions": ["results.view_result"]
        },
    ],

    # Custom links
    "usermenu_links": [
        {
            "name": "Support",
            "url": "#",
            "icon": "fas fa-question-circle",
        }
    ],

    # Order of apps
    "order_with_respect_to": ["jobs", "admitcards", "results"],

    # Related Modal Settings
    "related_modal_active": True,

    # Theme
    "theme": "default",
    "dark_mode_theme": "darkly",

    # Buttons
    "show_ui_builder": True,

    # Custom CSS
    "custom_css": "admin/css/jazzmin_custom.css",

    # Pagination
    "list_per_page": 25,

    # Login
    "login_logo": "logos/logo.svg",

    # Footer
    "footer": "NaukriNova © 2024. All rights reserved.",
}
```

### INSTALLED_APPS Update

```python
INSTALLED_APPS = [
    'jazzmin',  # Must be before django.contrib.admin
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'corsheaders',
    'rest_framework',
    'django_filters',
    'jobs',
    'admitcards',
    'results',
]
```

---

## jobs/admin.py

```python
from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.db.models import Q
from .models import Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = [
        'job_title_with_badge',
        'department',
        'location',
        'qualification',
        'last_date_formatted',
        'status_indicator',
        'pdf_status',
        'created_at_formatted'
    ]

    list_filter = [
        'department',
        'qualification',
        'location',
        'created_at',
        'badge',
    ]

    search_fields = [
        'title',
        'department',
        'location',
        'qualification',
        'description',
    ]

    ordering = ['-created_at']
    date_hierarchy = 'created_at'
    list_per_page = 25
    list_editable = ['qualification']
    list_max_show_all = 100

    readonly_fields = [
        'created_at',
        'preview_pdf',
        'job_summary',
    ]

    fieldsets = (
        ('📋 Basic Information', {
            'fields': ('title', 'department', 'location', 'qualification', 'job_summary'),
            'classes': ('wide', 'extrapretty'),
            'description': 'Core job posting details',
        }),
        ('📅 Important Dates', {
            'fields': ('last_date',),
            'classes': ('wide',),
        }),
        ('🔗 Links & Documents', {
            'fields': ('apply_link', 'notification_pdf', 'preview_pdf'),
            'classes': ('wide',),
        }),
        ('📊 Status & Metadata', {
            'fields': ('badge', 'created_at'),
            'classes': ('collapse',),
        }),
    )

    def job_title_with_badge(self, obj):
        """Display job title with a colored badge"""
        badge_colors = {
            'NEW': 'success',
            'ENDING SOON': 'warning',
            'CLOSED': 'danger',
        }
        color = badge_colors.get(obj.badge, 'info')
        title = f"<strong>{obj.title}</strong>"
        badge = f'<span class="badge badge-{color}" style="margin-left: 8px;">{obj.badge}</span>'
        return format_html(title + badge)
    job_title_with_badge.short_description = '💼 Job Title'
    job_title_with_badge.admin_order_field = 'title'

    def last_date_formatted(self, obj):
        """Format last date with visual indicator"""
        from datetime import date
        today = date.today()
        days_remaining = (obj.last_date - today).days

        if days_remaining < 0:
            return format_html(
                '<span class="badge badge-danger">⏰ CLOSED</span>'
            )
        elif days_remaining <= 3:
            return format_html(
                '<span class="badge badge-warning">⏱ {} days left</span>',
                days_remaining
            )
        else:
            return format_html(
                '<span class="badge badge-info">📅 {}</span>',
                obj.last_date.strftime('%d %b, %Y')
            )
    last_date_formatted.short_description = '📅 Deadline'
    last_date_formatted.admin_order_field = 'last_date'

    def status_indicator(self, obj):
        """Visual status indicator"""
        if obj.badge == 'NEW':
            icon = '✨'
            color = 'success'
        elif obj.badge == 'ENDING SOON':
            icon = '⏳'
            color = 'warning'
        else:
            icon = '✓'
            color = 'secondary'

        return format_html(
            '<span class="badge badge-{}">{} {}</span>',
            color, icon, obj.badge
        )
    status_indicator.short_description = '🎯 Status'

    def pdf_status(self, obj):
        """PDF availability status"""
        if obj.notification_pdf:
            return format_html(
                '<a href="{}" target="_blank" class="badge badge-success" style="text-decoration: none; padding: 5px 10px;">'
                '<i class="fas fa-file-pdf"></i> View PDF</a>',
                obj.notification_pdf.url
            )
        return format_html('<span class="badge badge-light">❌ No PDF</span>')
    pdf_status.short_description = '📄 Notification'

    def created_at_formatted(self, obj):
        """Format created date"""
        return format_html(
            '<small>{}</small>',
            obj.created_at.strftime('%d %b, %Y')
        )
    created_at_formatted.short_description = '📆 Posted On'
    created_at_formatted.admin_order_field = 'created_at'

    def preview_pdf(self, obj):
        """Preview PDF link"""
        if obj.notification_pdf:
            return format_html(
                '<a href="{}" target="_blank" class="btn btn-sm btn-outline-primary">'
                '<i class="fas fa-eye"></i> Preview PDF</a>',
                obj.notification_pdf.url
            )
        return format_html('<p class="text-muted">No PDF available</p>')
    preview_pdf.short_description = '📖 PDF Preview'

    def job_summary(self, obj):
        """Quick job summary"""
        summary = f"""
        <div style="background: #f8f9fa; padding: 15px; border-radius: 5px;">
            <p><strong>Position:</strong> {obj.title}</p>
            <p><strong>Department:</strong> {obj.department}</p>
            <p><strong>Location:</strong> {obj.location}</p>
            <p><strong>Qualification:</strong> {obj.qualification}</p>
            <p><strong>Deadline:</strong> {obj.last_date.strftime('%d %b, %Y')}</p>
            <p><strong>Posted:</strong> {obj.created_at.strftime('%d %b, %Y %H:%M')}</p>
        </div>
        """
        return format_html(summary)
    job_summary.short_description = '📋 Job Summary'

    class Media:
        css = {
            'all': ('admin/css/jazzmin_custom.css',)
        }
        js = ('admin/js/job_admin.js',)
```

---

## admitcards/admin.py

```python
from django.contrib import admin
from django.utils.html import format_html
from django.db.models import Q
from .models import AdmitCard


@admin.register(AdmitCard)
class AdmitCardAdmin(admin.ModelAdmin):
    list_display = [
        'exam_name_with_icon',
        'date_formatted',
        'status_badge',
        'download_status',
        'created_at_formatted',
    ]

    list_filter = [
        'status',
        'date',
        'created_at',
    ]

    search_fields = [
        'exam_name',
        'description',
    ]

    ordering = ['-date']
    date_hierarchy = 'date'
    list_per_page = 25
    list_editable = ['status']
    list_max_show_all = 100

    readonly_fields = [
        'created_at',
        'preview_link',
        'admit_card_summary',
    ]

    fieldsets = (
        ('📋 Exam Information', {
            'fields': ('exam_name', 'description', 'admit_card_summary'),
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
        ('📊 Metadata', {
            'fields': ('created_at',),
            'classes': ('collapse',),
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

    def created_at_formatted(self, obj):
        """Format created date"""
        if hasattr(obj, 'created_at'):
            return format_html(
                '<small>{}</small>',
                obj.created_at.strftime('%d %b, %Y')
            )
        return '-'
    created_at_formatted.short_description = '📆 Added On'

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
            <p><strong>Description:</strong> {obj.description if obj.description else 'N/A'}</p>
        </div>
        """
        return format_html(summary)
    admit_card_summary.short_description = '📋 Summary'

    class Media:
        css = {
            'all': ('admin/css/jazzmin_custom.css',)
        }
        js = ('admin/js/admitcard_admin.js',)
```

---

## results/admin.py

```python
from django.contrib import admin
from django.utils.html import format_html
from .models import Result


@admin.register(Result)
class ResultAdmin(admin.ModelAdmin):
    list_display = [
        'result_title_with_icon',
        'release_date_formatted',
        'link_status',
        'created_at_formatted',
    ]

    list_filter = [
        'release_date',
        'created_at',
    ]

    search_fields = [
        'title',
        'description',
    ]

    ordering = ['-release_date']
    date_hierarchy = 'release_date'
    list_per_page = 25
    list_max_show_all = 100

    readonly_fields = [
        'created_at',
        'preview_result',
        'result_summary',
    ]

    fieldsets = (
        ('📋 Result Information', {
            'fields': ('title', 'description', 'result_summary'),
            'classes': ('wide', 'extrapretty'),
            'description': 'Result details and overview',
        }),
        ('📅 Release Information', {
            'fields': ('release_date',),
            'classes': ('wide',),
        }),
        ('📥 Result Link', {
            'fields': ('pdf_link', 'preview_result'),
            'classes': ('wide',),
        }),
        ('📊 Metadata', {
            'fields': ('created_at',),
            'classes': ('collapse',),
        }),
    )

    def result_title_with_icon(self, obj):
        """Display result title with icon"""
        icon = '📊'
        return format_html(
            '<strong>{} {}</strong>',
            icon,
            obj.title
        )
    result_title_with_icon.short_description = '📝 Result Title'
    result_title_with_icon.admin_order_field = 'title'

    def release_date_formatted(self, obj):
        """Format release date with visual indicator"""
        from datetime import date
        today = date.today()
        days_since = (today - obj.release_date).days

        if days_since < 0:
            days_until = abs(days_since)
            return format_html(
                '<span class="badge badge-warning">⏳ Releasing in {} days</span>',
                days_until
            )
        elif days_since == 0:
            return format_html(
                '<span class="badge badge-success">🎉 Released Today!</span>'
            )
        else:
            return format_html(
                '<span class="badge badge-info">📅 {}</span>',
                obj.release_date.strftime('%d %b, %Y')
            )
    release_date_formatted.short_description = '📅 Release Date'
    release_date_formatted.admin_order_field = 'release_date'

    def link_status(self, obj):
        """Result link status"""
        if obj.pdf_link:
            # Determine if it's a PDF or external link
            if obj.pdf_link.endswith('.pdf'):
                icon = '📄'
                label = 'View PDF'
            else:
                icon = '🔗'
                label = 'Open Link'

            return format_html(
                '<a href="{}" target="_blank" class="badge badge-success" style="text-decoration: none; padding: 5px 10px;">'
                '<i class="fas fa-external-link-alt"></i> {}</a>',
                obj.pdf_link,
                label
            )
        return format_html('<span class="badge badge-light">🔒 Not Available</span>')
    link_status.short_description = '🔗 Link'

    def created_at_formatted(self, obj):
        """Format created date"""
        if hasattr(obj, 'created_at'):
            return format_html(
                '<small>{}</small>',
                obj.created_at.strftime('%d %b, %Y')
            )
        return '-'
    created_at_formatted.short_description = '📆 Added On'

    def preview_result(self, obj):
        """Preview result link"""
        if obj.pdf_link:
            if obj.pdf_link.endswith('.pdf'):
                return format_html(
                    '<a href="{}" target="_blank" class="btn btn-sm btn-outline-success">'
                    '<i class="fas fa-file-pdf"></i> View PDF</a>',
                    obj.pdf_link
                )
            else:
                return format_html(
                    '<a href="{}" target="_blank" class="btn btn-sm btn-outline-success">'
                    '<i class="fas fa-external-link-alt"></i> Open Link</a>',
                    obj.pdf_link
                )
        return format_html('<p class="text-muted">Result link will be available after release</p>')
    preview_result.short_description = '📖 Preview'

    def result_summary(self, obj):
        """Quick result summary"""
        summary = f"""
        <div style="background: #f8f9fa; padding: 15px; border-radius: 5px;">
            <p><strong>Title:</strong> {obj.title}</p>
            <p><strong>Release Date:</strong> {obj.release_date.strftime('%d %b, %Y')}</p>
            <p><strong>Description:</strong> {obj.description if obj.description else 'N/A'}</p>
        </div>
        """
        return format_html(summary)
    result_summary.short_description = '📋 Summary'

    class Media:
        css = {
            'all': ('admin/css/jazzmin_custom.css',)
        }
        js = ('admin/js/result_admin.js',)
```

---

## CSS Customization

### Key CSS Variables to Customize

In `static/admin/css/jazzmin_custom.css`, find the `:root` section:

```css
:root {
  --primary-color: #6366f1; /* Main brand color (Indigo) */
  --primary-dark: #4f46e5; /* Dark shade of primary */
  --primary-light: #818cf8; /* Light shade of primary */
  --success-color: #10b981; /* Success/Available (Green) */
  --warning-color: #f59e0b; /* Warning/Ending soon (Amber) */
  --danger-color: #ef4444; /* Danger/Closed (Red) */
  --info-color: #3b82f6; /* Info/Coming soon (Blue) */
  --dark: #1f2937; /* Text color */
  --light: #f9fafb; /* Light background */
  --border-radius: 8px; /* Corner radius */
  --transition: all 0.3s ease; /* Animation transition */
}
```

### Example Color Customizations

#### Change to Blue/Green Theme:

```css
--primary-color: #3b82f6; /* Blue */
--primary-dark: #1e40af;
--success-color: #059669; /* Dark Green */
--warning-color: #f59e0b;
--danger-color: #dc2626;
```

#### Change to Purple Theme:

```css
--primary-color: #a855f7; /* Purple */
--primary-dark: #9333ea;
--success-color: #10b981;
--warning-color: #f59e0b;
--danger-color: #ef4444;
```

---

## Logo & Branding

### Logo File Location

```
naukrinova_backend/
└── static/
    └── logos/
        └── logo.svg
```

### How to Replace Logo

1. **Prepare your logo** (recommended: SVG or PNG, 200x200px minimum)
2. **Place it** in `static/logos/` folder
3. **Update settings.py**:
   ```python
   "site_logo": "logos/your-logo-file.svg",  # or .png
   "login_logo": "logos/your-logo-file.svg",
   ```
4. **Run collectstatic**:
   ```bash
   python manage.py collectstatic
   ```

### Logo Format Recommendations

- **SVG**: Scalable, small file size, perfect for logos
- **PNG**: 200x200px, transparent background ideal
- **JPG**: Works but not recommended (no transparency)

### Current Logo

The default logo is an SVG file with NaukriNova branding showing a briefcase with a lock.

---

## Installation & Setup Commands

### One-time Setup:

```bash
# Navigate to backend
cd naukrinova_backend

# Install dependencies (Jazzmin already in requirements.txt)
pip install -r requirements.txt

# Collect static files
python manage.py collectstatic

# Run migrations (if needed)
python manage.py migrate

# Create superuser (if needed)
python manage.py createsuperuser
```

### Run Development Server:

```bash
python manage.py runserver
```

Visit: `http://localhost:8000/admin`

---

## Additional Features & Tips

### Add Custom Admin Actions

```python
@admin.action(description="Mark as Active")
def make_active(self, request, queryset):
    queryset.update(status='active')

JobAdmin.actions = [make_active]
```

### Add Export Functionality

```bash
pip install django-import-export
```

Then in admin.py:

```python
from import_export.admin import ImportExportModelAdmin

class JobAdmin(ImportExportModelAdmin):
    # ... rest of admin config
```

### Customize Admin Pagination

In `JAZZMIN_SETTINGS`:

```python
"list_per_page": 50,  # Default is 25
```

### Hide Models or Apps

In `JAZZMIN_SETTINGS`:

```python
"hide_apps": ["auth"],  # Hide entire app
"hide_models": ["auth.permission"],  # Hide specific models
```

---

**All files are ready to use! 🚀**

For detailed usage, refer to:

- `JAZZMIN_SETUP.md` - Complete setup guide
- `JAZZMIN_QUICK_START.md` - Quick reference
- Jazzmin Docs: https://django-jazzmin.readthedocs.io/
