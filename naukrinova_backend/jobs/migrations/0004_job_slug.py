# Generated for readable job detail URLs.

from django.db import migrations, models
from django.utils.text import slugify


def populate_job_slugs(apps, schema_editor):
    Job = apps.get_model('jobs', 'Job')
    used_slugs = set()

    for job in Job.objects.all().order_by('id'):
        base_slug = slugify(job.title)[:240] or f'job-{job.pk}'
        slug = base_slug
        counter = 2

        while slug in used_slugs or Job.objects.filter(slug=slug).exclude(pk=job.pk).exists():
            suffix = f'-{counter}'
            slug = f'{base_slug[:280 - len(suffix)]}{suffix}'
            counter += 1

        job.slug = slug
        job.save(update_fields=['slug'])
        used_slugs.add(slug)


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0003_job_notification_url_job_summary_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='job',
            name='slug',
            field=models.SlugField(blank=True, db_index=True, max_length=280, null=True, unique=True),
        ),
        migrations.RunPython(populate_job_slugs, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='job',
            name='slug',
            field=models.SlugField(blank=True, db_index=True, max_length=280, unique=True),
        ),
    ]
