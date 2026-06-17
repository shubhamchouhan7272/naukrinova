from django.urls import path
from .views import job_detail, job_list, job_preview

urlpatterns = [
    path('list/', job_list, name='job_list'),
    path('<int:pk>/preview/', job_preview, name='job-preview'),
    path('<int:job_id>/', job_detail, name='job_detail'),
]
