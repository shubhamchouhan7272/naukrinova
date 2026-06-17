from rest_framework import serializers
from .models import AdmitCard

class AdmitCardSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdmitCard
        fields = '__all__'