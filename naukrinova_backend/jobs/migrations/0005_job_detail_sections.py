from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0004_job_slug'),
    ]

    operations = [
        migrations.AddField(
            model_name='job',
            name='admit_card_date',
            field=models.CharField(blank=True, help_text='Admit card date or note', max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='advertisement_number',
            field=models.CharField(blank=True, help_text='Official advertisement or notification number', max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='age_limit',
            field=models.TextField(blank=True, help_text='Age limit and relaxation details', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='application_fee',
            field=models.TextField(blank=True, help_text='Application fee details', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='application_start_date',
            field=models.CharField(blank=True, help_text='Application start date or note', max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='educational_qualification',
            field=models.TextField(blank=True, help_text='Detailed educational qualification', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='exam_date',
            field=models.CharField(blank=True, help_text='Exam date or note', max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='fee_payment_last_date',
            field=models.CharField(blank=True, help_text='Fee payment last date or note', max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='how_to_apply',
            field=models.TextField(blank=True, help_text='How to apply instructions', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='official_website',
            field=models.URLField(blank=True, help_text='Official website or source URL', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='organization_name',
            field=models.CharField(blank=True, help_text='Recruiting organization or commission name', max_length=255, null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='physical_efficiency_test',
            field=models.TextField(blank=True, help_text='Physical efficiency test details, if applicable', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='physical_standard',
            field=models.TextField(blank=True, help_text='Physical standard details, if applicable', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='selection_process',
            field=models.TextField(blank=True, help_text='Selection process details', null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='total_posts',
            field=models.CharField(blank=True, help_text='Total number of posts or vacancies', max_length=100, null=True),
        ),
        migrations.AddField(
            model_name='job',
            name='vacancy_details',
            field=models.TextField(blank=True, help_text='Vacancy details by post, category, or department', null=True),
        ),
    ]
