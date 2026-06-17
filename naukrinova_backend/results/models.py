from django.db import models

class Result(models.Model):
    RESULT_TYPES = [
        ('declared', 'Declared'),
        ('merit_list', 'Merit List'),
        ('cutoff', 'Cut Off'),
        ('scorecard', 'Scorecard'),
        ('expected', 'Expected'),
    ]

    title = models.CharField(max_length=255)
    category = models.CharField(max_length=50, default='SSC')
    organization = models.CharField(max_length=255, blank=True, default='')
    release_date = models.DateField()
    pdf_link = models.URLField()
    result_type = models.CharField(max_length=20, choices=RESULT_TYPES, default='declared')
    official_link = models.URLField(blank=True, default='')
    cutoff_link = models.URLField(blank=True, null=True)
    total_posts = models.PositiveIntegerField(blank=True, null=True)
    status = models.CharField(max_length=20, default='declared')

    class Meta:
        ordering = ['-release_date']

    def __str__(self):
        return self.title
