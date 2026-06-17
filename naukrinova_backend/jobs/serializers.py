from rest_framework import serializers
from .models import Job, JobPhysicalEfficiency, JobPhysicalStandard, JobVacancyDetail


class JobVacancyDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobVacancyDetail
        fields = [
            'post_name',
            'category',
            'number_of_posts',
            'ur',
            'obc',
            'sc',
            'st',
            'ews',
            'ph',
            'salary',
        ]


class JobPhysicalStandardSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobPhysicalStandard
        fields = ['category', 'height', 'chest', 'weight', 'run_distance', 'run_time']


class JobPhysicalEfficiencySerializer(serializers.ModelSerializer):
    class Meta:
        model = JobPhysicalEfficiency
        fields = ['test_name', 'gender', 'details', 'unit']


class JobSerializer(serializers.ModelSerializer):
    badge = serializers.ReadOnlyField()
    notification_pdf_url = serializers.SerializerMethodField()
    notification_source_url = serializers.SerializerMethodField()
    short_notification_url = serializers.SerializerMethodField()
    job_banner_url = serializers.SerializerMethodField()
    qualification_display = serializers.CharField(source='get_qualification_display', read_only=True)
    vacancy_table = JobVacancyDetailSerializer(many=True, read_only=True)
    physical_standard_table = JobPhysicalStandardSerializer(many=True, read_only=True)
    physical_efficiency_table = JobPhysicalEfficiencySerializer(many=True, read_only=True)

    class Meta:
        model = Job
        fields = [
            'id',
            'slug',
            'title',
            'department',
            'location',
            'state',
            'qualification',
            'qualification_display',
            'job_type',
            'job_category',
            'salary_pay_scale',
            'last_date',
            'apply_link',
            'summary',
            'organization_name',
            'advertisement_number',
            'total_posts',
            'application_start_date',
            'fee_payment_last_date',
            'exam_date',
            'admit_card_date',
            'result_date',
            'interview_date',
            'document_verification_date',
            'short_notification',
            'short_notification_url',
            'job_banner',
            'job_banner_url',
            'application_mode',
            'required_documents',
            'application_fee',
            'age_limit',
            'vacancy_details',
            'vacancy_visible_columns',
            'educational_qualification',
            'physical_standard',
            'physical_efficiency_test',
            'vacancy_table',
            'physical_standard_table',
            'physical_efficiency_table',
            'how_to_apply',
            'selection_process',
            'official_website',
            'notification_pdf',
            'notification_pdf_url',
            'notification_url',
            'notification_source_url',
            'meta_title',
            'meta_description',
            'meta_keywords',
            'status',
            'publish_datetime',
            'created_at',
            'updated_at',
            'badge',
        ]

    def get_notification_pdf_url(self, obj):
        if obj.notification_pdf:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.notification_pdf.url)
            return obj.notification_pdf.url
        return None

    def get_notification_source_url(self, obj):
        return self.get_notification_pdf_url(obj) or obj.notification_url

    def get_short_notification_url(self, obj):
        if obj.short_notification:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.short_notification.url)
            return obj.short_notification.url
        return None

    def get_job_banner_url(self, obj):
        if obj.job_banner:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.job_banner.url)
            return obj.job_banner.url
        return None
