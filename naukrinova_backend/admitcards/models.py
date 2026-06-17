from django.db import models

class AdmitCard(models.Model):
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('coming_soon', 'Coming Soon'),
    ]

    exam_name = models.CharField(max_length=255)
    date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='coming_soon')
    download_link = models.URLField()

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return self.exam_name
