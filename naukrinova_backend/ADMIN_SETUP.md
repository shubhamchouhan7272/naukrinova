# NaukriNova Admin Panel Setup Guide

## 🚀 Complete Setup Steps

### 1. Install Dependencies
```bash
cd naukrinova_backend
pip install -r requirements.txt
```

### 2. Run Migrations
```bash
python manage.py migrate
```

### 3. Create Superuser (if not exists)
```bash
python manage.py createsuperuser
```

### 4. Add Logo Files
Place your logo files in `static/admin/img/`:
- `logo.png` (light theme logo)
- `logo-dark.png` (dark theme logo)
- `favicon.ico` (favicon)

### 5. Collect Static Files
```bash
python manage.py collectstatic --noinput
```

### 6. Run Development Server
```bash
python manage.py runserver
```

### 7. Access Admin Panel
Navigate to: `http://127.0.0.1:8000/admin/`

## 🎨 Customization Options

### Change Color Theme
Edit `JAZZMIN_UI_TWEAKS` in `settings.py`:
```python
JAZZMIN_UI_TWEAKS = {
    "brand_colour": "navbar-indigo",  # Change to: navbar-blue, navbar-purple, etc.
    "accent": "accent-indigo",
    "navbar": "navbar-indigo navbar-dark",
    "sidebar": "sidebar-dark-indigo",
}
```

### Add Custom Links
Add to `JAZZMIN_SETTINGS["topmenu_links"]`:
```python
{"name": "Analytics", "url": "admin:analytics_dashboard", "permissions": ["auth.view_user"]},
```

### Customize Icons
Add to `JAZZMIN_SETTINGS["icons"]`:
```python
"your_app.YourModel": "fas fa-your-icon",
```

## 📱 Features Added

- ✅ Modern Jazzmin UI with premium styling
- ✅ Custom branding with NaukriNova theme
- ✅ Enhanced search and filtering
- ✅ Inline editing capabilities
- ✅ Status badges and visual indicators
- ✅ Responsive design
- ✅ FontAwesome icons for all models
- ✅ Custom CSS with gradients and animations
- ✅ Improved typography with Inter font
- ✅ Better form styling and interactions

## 🔧 Admin Improvements

### Jobs Admin
- Enhanced list display with status badges
- PDF status indicators
- Inline editing for qualification and dates
- Advanced filtering and search

### Admit Cards Admin
- Status badges with color coding
- Download link buttons
- Date hierarchy navigation

### Results Admin
- Result link buttons
- Release date filtering
- Enhanced search capabilities

## 🎯 SaaS Dashboard Features

- Clean, modern sidebar navigation
- Gradient buttons and cards
- Smooth animations and transitions
- Professional color scheme
- Mobile-responsive design
- Custom scrollbar styling
- Loading states and micro-interactions

## 📋 Next Steps

1. Add your logo files to `static/admin/img/`
2. Customize colors in `JAZZMIN_UI_TWEAKS`
3. Test all admin functionality
4. Deploy with collected static files

## 🐛 Troubleshooting

- If styles don't load: Run `python manage.py collectstatic`
- If icons don't show: Check FontAwesome version in Jazzmin
- If colors don't change: Clear browser cache

## 📞 Support

For Jazzmin documentation: https://django-jazzmin.readthedocs.io/