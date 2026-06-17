from rest_framework import viewsets
from .models import AdmitCard
from .serializers import AdmitCardSerializer

class AdmitCardViewSet(viewsets.ModelViewSet):
    queryset = AdmitCard.objects.all()
    serializer_class = AdmitCardSerializer
    pagination_class = None
