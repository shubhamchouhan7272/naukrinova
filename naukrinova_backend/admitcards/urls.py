from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AdmitCardViewSet

router = DefaultRouter()
router.register(r'', AdmitCardViewSet)

urlpatterns = [
    path('', include(router.urls)),
]