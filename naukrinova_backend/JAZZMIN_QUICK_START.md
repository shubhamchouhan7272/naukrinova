# 🚀 NaukriNova Jazzmin Admin Dashboard - Quick Start

## One-Liner Setup

```bash
cd naukrinova_backend && python manage.py collectstatic && python manage.py runserver
```

Then visit: **http://localhost:8000/admin**

---

## 📊 What You'll See

### Dashboard Sections

| Section         | Features                                                                  |
| --------------- | ------------------------------------------------------------------------- |
| **Jobs**        | 💼 Briefcase icon, deadline counters, NEW/ENDING badges, PDF quick-links  |
| **Admit Cards** | 🎓 Exam cards with 📅 date hierarchy, status indicators, download buttons |
| **Results**     | 📊 Chart-line icon, release date tracking, result links with icons        |

---

## 🎨 Visual Elements

### Colors & Indicators

- 🟣 **Primary (Indigo)**: Main interactive elements
- 🟢 **Success (Green)**: Available, published, working
- 🟠 **Warning (Orange)**: Ending soon, expiring, needs attention
- 🔴 **Danger (Red)**: Closed, expired, unavailable
- 🔵 **Info (Blue)**: General information, coming soon

### Icons Used

- 💼 Jobs list
- 🎓 Admit Cards list
- 📊 Results list
- 📋 Form headers
- ✨ Status indicators
- 📅 Date fields

---

## ⚙️ Key Configuration Files

### `settings.py` - Jazzmin Config

```python
INSTALLED_APPS = [
    'jazzmin',  # Must be FIRST
    'django.contrib.admin',
    # ... rest of apps
]

JAZZMIN_SETTINGS = {
    "site_title": "NaukriNova Admin",
    "site_header": "NaukriNova Dashboard",
    "site_brand": "NaukriNova",
    "site_logo": "logos/logo.svg",
    # ... more settings
}
```

### `jobs/admin.py` - Jobs Admin

```python
@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = [
        'job_title_with_badge',
        'department',
        'location',
        'last_date_formatted',
        'status_indicator',
        'pdf_status',
    ]
    # ... more configurations
```

### `admitcards/admin.py` - AdmitCard Admin

```python
@admin.register(AdmitCard)
class AdmitCardAdmin(admin.ModelAdmin):
    list_display = [
        'exam_name_with_icon',
        'date_formatted',
        'status_badge',
        'download_status',
    ]
    # ... more configurations
```

### `results/admin.py` - Results Admin

```python
@admin.register(Result)
class ResultAdmin(admin.ModelAdmin):
    list_display = [
        'result_title_with_icon',
        'release_date_formatted',
        'link_status',
    ]
    # ... more configurations
```

### `static/admin/css/jazzmin_custom.css` - Styling

```css
:root {
  --primary-color: #6366f1;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  --border-radius: 8px;
}
/* 300+ lines of modern CSS */
```

---

## 🎯 Common Tasks

### View All Jobs

1. Click "Jobs" in top menu OR click "Job" in sidebar
2. See all jobs with badges showing status
3. Click any job to edit or view details

### Filter Jobs by Department

1. Go to Jobs list
2. On the right sidebar, click "Department"
3. Select desired department
4. List auto-filters

### Search for a Job

1. Go to Jobs list
2. Use search box at top (searches title, department, location, qualification)
3. Press Enter to search

### Edit Job Status

1. Go to Jobs list
2. Look for "Qualification" column
3. Click to edit inline without opening full form
4. Click Save

### View Job Details

1. Go to Jobs list
2. Click on any job title
3. See full form with:
   - Job summary box
   - PDF preview link
   - All details in organized fieldsets
4. Make changes and Save

### Filter Admit Cards by Date

1. Go to Admit Cards list
2. Click on year/month/day in "Exam Date" hierarchy above list
3. List filters to show only cards for that period

### Search Results

1. Go to Results list
2. Use search box (searches title, description)
3. Or filter by release date range

---

## 🔒 Admin Permissions

Users see only what they have permission for. Permissions are based on:

- `view_job` - Can view jobs
- `add_job` - Can add jobs
- `change_job` - Can edit jobs
- `delete_job` - Can delete jobs

Same for admitcards and results.

---

## 📱 Mobile View

The dashboard is fully responsive:

- Sidebar collapses on mobile
- Tables stack on small screens
- Touch-friendly buttons
- All functionality preserved

---

## 🌙 Dark Mode

Automatically uses system dark mode preference:

- Windows: Settings > Personalization > Colors
- Mac: System Preferences > General > Dark
- Linux: Desktop environment settings

---

## 📈 Performance Features

- **Pagination**: 25 items per page (reduces page load)
- **Date Hierarchy**: Skip through months/years quickly
- **Inline Editing**: Edit without page reload
- **Search**: Fast full-text search
- **Filtering**: Quick model-based filters

---

## 🛠️ Customization Shortcuts

### Change Primary Color

Edit `static/admin/css/jazzmin_custom.css`:

```css
--primary-color: #YOUR_COLOR_HEX;
```

### Change Logo

Replace `static/logos/logo.svg` with your logo file.
Update `settings.py`:

```python
"site_logo": "logos/your-logo-file.png",
```

### Change Site Title

In `settings.py` `JAZZMIN_SETTINGS`:

```python
"site_title": "Your Admin Title",
"site_header": "Your Dashboard Header",
```

### Add Top Menu Link

In `settings.py` `JAZZMIN_SETTINGS`:

```python
"topmenu_links": [
    # ... existing links
    {
        "name": "New Link",
        "url": "/admin/app/model/",
        "permissions": ["app.view_model"]
    },
],
```

---

## 🚨 If Something Goes Wrong

### Static files not loading

```bash
python manage.py collectstatic --clear
```

### Styles not updating

1. Hard refresh: `Ctrl + Shift + R` (Windows/Linux) or `Cmd + Shift + R` (Mac)
2. Or clear browser cache
3. If still broken: `rm -rf staticfiles/ && python manage.py collectstatic`

### Logo not showing

1. Check file exists: `static/logos/logo.svg`
2. Run collectstatic
3. Check browser console (F12) for 404 errors

### Admin interface broken

```bash
python manage.py migrate
python manage.py runserver
```

---

## 📚 Documentation Links

Inside admin you'll find:

- Field help text (appears on hover)
- Date selectors for date fields
- Related model popups
- Admin actions (if configured)

For more:

- Jazzmin: https://django-jazzmin.readthedocs.io/
- Django Admin: https://docs.djangoproject.com/en/4.1/ref/contrib/admin/

---

## ✅ Setup Verification

Your setup includes:

- ✅ Jazzmin installed and configured
- ✅ Custom Poppins font
- ✅ Gradient color scheme
- ✅ Emoji indicators
- ✅ Status badges
- ✅ Modern CSS styling
- ✅ Responsive design
- ✅ Dark mode support
- ✅ Brand logo
- ✅ Top menu navigation
- ✅ Rich list displays
- ✅ Advanced filtering
- ✅ Full-text search
- ✅ Date hierarchies
- ✅ Quick summaries
- ✅ PDF previews
- ✅ Inline editing
- ✅ Professional organization

---

## 🎓 Learning Path

1. **Explore**: Navigate the dashboard and explore features
2. **Practice**: Add/edit/delete test items
3. **Customize**: Update logo and colors to match your brand
4. **Extend**: Add more models and admin classes
5. **Deploy**: Set up for production with proper settings

---

**Enjoy your premium admin dashboard! 🚀**

Questions? Check the full JAZZMIN_SETUP.md guide.
