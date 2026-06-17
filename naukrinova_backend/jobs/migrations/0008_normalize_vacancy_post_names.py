from django.db import migrations


def normalize_vacancy_post_names(apps, schema_editor):
    Job = apps.get_model('jobs', 'Job')
    JobVacancyDetail = apps.get_model('jobs', 'JobVacancyDetail')

    for job in Job.objects.all():
        rows = list(JobVacancyDetail.objects.filter(job=job).order_by('order', 'id'))
        post_names = sorted({row.post_name for row in rows if row.post_name})

        if len(post_names) != 1:
            continue

        for row in rows:
            if not row.post_name:
                row.post_name = post_names[0]
                row.save(update_fields=['post_name'])


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0007_populate_job_table_sections'),
    ]

    operations = [
        migrations.RunPython(normalize_vacancy_post_names, migrations.RunPython.noop),
    ]
