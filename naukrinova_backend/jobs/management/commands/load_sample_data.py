from django.core.management.base import BaseCommand
from django.utils import timezone
from jobs.models import Job
from admitcards.models import AdmitCard
from results.models import Result

class Command(BaseCommand):
    help = 'Load sample data for NaukriNova'

    def handle(self, *args, **options):
        # Create sample jobs
        Job.objects.get_or_create(
            title="SSC CGL 2026 Tier 1",
            defaults={
                'department': 'SSC',
                'location': 'All India',
                'qualification': 'graduate',
                'last_date': '2026-05-21',
                'apply_link': 'https://ssc.nic.in',
                'notification_pdf': 'https://ssc.nic.in/pdf/notification.pdf',
                'created_at': timezone.now()
            }
        )

        Job.objects.get_or_create(
            title="IBPS PO 2026",
            defaults={
                'department': 'Banking',
                'location': 'All India',
                'qualification': 'graduate',
                'last_date': '2026-05-28',
                'apply_link': 'https://ibps.in',
                'notification_pdf': 'https://ibps.in/pdf/po.pdf',
                'created_at': timezone.now()
            }
        )

        # Create sample admit cards
        AdmitCard.objects.get_or_create(
            exam_name="SSC CGL Tier 1 Admit Card",
            defaults={
                'date': '2026-05-21',
                'status': 'available',
                'download_link': 'https://ssc.nic.in/admit/ssc-cgl-tier1'
            }
        )

        # Create sample results
        Result.objects.get_or_create(
            title="SSC CHSL 2025 Result",
            defaults={
                'category': 'SSC',
                'organization': 'Staff Selection Commission',
                'release_date': '2026-04-10',
                'pdf_link': 'https://ssc.nic.in/results/chsl-2025.pdf',
                'official_link': 'https://ssc.nic.in/results/chsl-2025.pdf',
                'cutoff_link': None,
                'total_posts': None,
                'result_type': 'declared',
                'status': 'declared',
            }
        )

        self.stdout.write(self.style.SUCCESS('Sample data loaded successfully'))
