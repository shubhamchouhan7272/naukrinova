from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0005_job_detail_sections'),
    ]

    operations = [
        migrations.CreateModel(
            name='JobPhysicalEfficiency',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('order', models.PositiveIntegerField(default=0)),
                ('test_name', models.CharField(blank=True, max_length=150)),
                ('gender', models.CharField(blank=True, max_length=100)),
                ('details', models.TextField(blank=True)),
                ('job', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='physical_efficiency_table', to='jobs.job')),
            ],
            options={
                'ordering': ['order', 'id'],
                'verbose_name': 'Physical efficiency row',
                'verbose_name_plural': 'Physical efficiency rows',
            },
        ),
        migrations.CreateModel(
            name='JobPhysicalStandard',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('order', models.PositiveIntegerField(default=0)),
                ('category', models.CharField(blank=True, max_length=150)),
                ('height', models.CharField(blank=True, max_length=100)),
                ('chest', models.CharField(blank=True, max_length=100)),
                ('weight', models.CharField(blank=True, max_length=100)),
                ('job', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='physical_standard_table', to='jobs.job')),
            ],
            options={
                'ordering': ['order', 'id'],
                'verbose_name': 'Physical standard row',
                'verbose_name_plural': 'Physical standard rows',
            },
        ),
        migrations.CreateModel(
            name='JobVacancyDetail',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('order', models.PositiveIntegerField(default=0)),
                ('post_name', models.CharField(blank=True, max_length=255)),
                ('category', models.CharField(blank=True, max_length=100)),
                ('number_of_posts', models.CharField(blank=True, max_length=50)),
                ('job', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='vacancy_table', to='jobs.job')),
            ],
            options={
                'ordering': ['order', 'id'],
                'verbose_name': 'Vacancy row',
                'verbose_name_plural': 'Vacancy rows',
            },
        ),
    ]
