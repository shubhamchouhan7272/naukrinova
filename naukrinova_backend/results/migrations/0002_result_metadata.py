from django.db import migrations, models


def populate_result_metadata(apps, schema_editor):
    Result = apps.get_model('results', 'Result')

    updates = {
        'UPPSC APO Pre Result 2026': {
            'category': 'UPSC',
            'result_type': 'declared',
            'organization': 'UP Public Service Commission',
        },
        'Rajasthan RPSC Junior Chemist Result 2026': {
            'category': 'State PSC',
            'result_type': 'declared',
            'organization': 'Rajasthan PSC',
        },
        'RPSC Agriculture Officer Result 2026': {
            'category': 'State PSC',
            'result_type': 'declared',
            'organization': 'Rajasthan PSC',
        },
        'SSC CHSL 2025 Result': {
            'category': 'SSC',
            'result_type': 'declared',
            'organization': 'Staff Selection Commission',
        },
    }

    for result in Result.objects.all():
        values = updates.get(result.title, {})
        for field, value in values.items():
            setattr(result, field, value)

        if not result.official_link:
            result.official_link = result.pdf_link
        if not result.status:
            result.status = result.result_type or 'declared'

        result.save(
            update_fields=[
                'category',
                'organization',
                'result_type',
                'official_link',
                'status',
            ]
        )


class Migration(migrations.Migration):

    dependencies = [
        ('results', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='result',
            name='category',
            field=models.CharField(default='SSC', max_length=50),
        ),
        migrations.AddField(
            model_name='result',
            name='organization',
            field=models.CharField(blank=True, default='', max_length=255),
        ),
        migrations.AddField(
            model_name='result',
            name='result_type',
            field=models.CharField(
                choices=[
                    ('declared', 'Declared'),
                    ('merit_list', 'Merit List'),
                    ('cutoff', 'Cut Off'),
                    ('scorecard', 'Scorecard'),
                    ('expected', 'Expected'),
                ],
                default='declared',
                max_length=20,
            ),
        ),
        migrations.AddField(
            model_name='result',
            name='official_link',
            field=models.URLField(blank=True, default=''),
        ),
        migrations.AddField(
            model_name='result',
            name='cutoff_link',
            field=models.URLField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='result',
            name='total_posts',
            field=models.PositiveIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='result',
            name='status',
            field=models.CharField(default='declared', max_length=20),
        ),
        migrations.RunPython(populate_result_metadata, migrations.RunPython.noop),
    ]
