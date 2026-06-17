import re

from django.db import migrations


def text_lines(value):
    if not value:
        return []
    return [line.strip() for line in value.splitlines() if line.strip()]


def parse_pipe_rows(value, keys):
    lines = text_lines(value)
    if len(lines) < 2 or not all('|' in line for line in lines):
        return []

    rows = []
    for line in lines[1:]:
        cells = [cell.strip() for cell in line.split('|') if cell.strip()]
        rows.append({key: cells[index] if index < len(cells) else '' for index, key in enumerate(keys)})
    return rows


def parse_vacancy_rows(value):
    pipe_rows = parse_pipe_rows(value, ['post_name', 'category', 'number_of_posts'])
    if pipe_rows:
        return pipe_rows

    rows = []
    lines = [line for line in text_lines(value) if not re.match(r'^post\s+name', line, re.I)]

    for index, line in enumerate(lines):
        parts = line.split()
        if not parts:
            continue

        number_of_posts = parts.pop()
        label = ' '.join(parts).strip()
        label_parts = label.split()
        category = label
        post_name = ''

        if index == 0 and len(label_parts) > 1:
            category = label_parts.pop()
            post_name = ' '.join(label_parts)

        rows.append({
            'post_name': post_name,
            'category': category,
            'number_of_posts': number_of_posts,
        })

    return rows


def parse_physical_standard_rows(value):
    pipe_rows = parse_pipe_rows(value, ['category', 'height', 'chest', 'weight'])
    if pipe_rows:
        return pipe_rows

    rows = []
    for line in text_lines(value):
        if re.match(r'^category\s+height', line, re.I):
            continue

        normalized = line.replace('\u2013', '-').replace('\u2014', '-')
        height_match = re.match(r'^(.*?)\s+(\d+\s*cms?)\s+(.+)$', normalized, re.I)

        if not height_match:
            rows.append({'category': normalized, 'height': '', 'chest': '', 'weight': ''})
            continue

        category, height, remaining = height_match.groups()
        weight_match = re.search(r'\s+(-|\d+\s*kg|N/A)$', remaining, re.I)
        weight = weight_match.group(1) if weight_match else ''
        chest = remaining[:weight_match.start()].strip() if weight_match else remaining.strip()

        rows.append({
            'category': category.strip(),
            'height': height.strip(),
            'chest': chest,
            'weight': weight,
        })

    return rows


def parse_physical_efficiency_rows(value):
    pipe_rows = parse_pipe_rows(value, ['test_name', 'gender', 'details'])
    if pipe_rows:
        return pipe_rows

    rows = []
    current_test_name = ''

    for line in text_lines(value):
        if re.match(r'^test\s+name', line, re.I):
            continue

        gender_match = re.search(r'\b(Male|Female)\b', line, re.I)

        if not gender_match:
            if rows:
                rows[-1]['details'] = f"{rows[-1]['details']} {line}".strip()
            continue

        test_name = line[:gender_match.start()].strip()
        gender = gender_match.group(1)
        details = line[gender_match.end():].strip()

        if test_name:
            current_test_name = test_name

        rows.append({
            'test_name': test_name or current_test_name,
            'gender': gender,
            'details': details,
        })

    return rows


def populate_table_sections(apps, schema_editor):
    Job = apps.get_model('jobs', 'Job')
    JobVacancyDetail = apps.get_model('jobs', 'JobVacancyDetail')
    JobPhysicalStandard = apps.get_model('jobs', 'JobPhysicalStandard')
    JobPhysicalEfficiency = apps.get_model('jobs', 'JobPhysicalEfficiency')

    for job in Job.objects.all():
        if job.vacancy_details and not JobVacancyDetail.objects.filter(job=job).exists():
            for order, row in enumerate(parse_vacancy_rows(job.vacancy_details), start=1):
                JobVacancyDetail.objects.create(job=job, order=order, **row)

        if job.physical_standard and not JobPhysicalStandard.objects.filter(job=job).exists():
            for order, row in enumerate(parse_physical_standard_rows(job.physical_standard), start=1):
                JobPhysicalStandard.objects.create(job=job, order=order, **row)

        if job.physical_efficiency_test and not JobPhysicalEfficiency.objects.filter(job=job).exists():
            for order, row in enumerate(parse_physical_efficiency_rows(job.physical_efficiency_test), start=1):
                JobPhysicalEfficiency.objects.create(job=job, order=order, **row)


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0006_job_table_sections'),
    ]

    operations = [
        migrations.RunPython(populate_table_sections, migrations.RunPython.noop),
    ]
