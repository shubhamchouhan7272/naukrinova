from rest_framework import viewsets, filters
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.admin.views.decorators import staff_member_required
from django.shortcuts import render, get_object_or_404
from .models import Job
from .serializers import JobSerializer

class JobViewSet(viewsets.ModelViewSet):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    lookup_field = 'slug'
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['department', 'qualification', 'location']
    search_fields = ['title', 'summary']
    pagination_class = None  # Disable pagination for now

    def get_object(self):
        lookup_value = self.kwargs.get(self.lookup_field)
        queryset = self.filter_queryset(self.get_queryset())

        if lookup_value and lookup_value.isdigit():
            return get_object_or_404(queryset, pk=lookup_value)

        return get_object_or_404(queryset, slug=lookup_value)

def job_list(request):
    jobs = Job.objects.all()
    return render(request, 'jobs/job_list.html', {'jobs': jobs})

def job_detail(request, job_id):
    job = get_object_or_404(
        Job.objects.prefetch_related(
            'vacancy_table',
            'physical_standard_table',
            'physical_efficiency_table',
        ),
        id=job_id,
    )
    return render(request, 'jobs/job_detail.html', {'job': job})


@staff_member_required
def job_preview(request, pk):
    job = get_object_or_404(
        Job.objects.prefetch_related(
            'vacancy_table',
            'physical_standard_table',
            'physical_efficiency_table',
        ),
        pk=pk,
    )
    return render(request, 'jobs/job_detail.html', {'job': job, 'preview': True})
