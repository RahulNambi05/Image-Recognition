from rest_framework import serializers
from ..models.annotation import Annotation

# Annotation serializer
# アノテーション用シリアライザー
class AnnotationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Annotation
        fields = ['id', 'ai_model', 'file_name', 'annotation', 'rf_uploaded', \
                'image', 'thumbnail', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']
        """
        extra_kwargs = {
            'thumbnail': {'required': False},
            'created_by': {'required': False},
        }
        """
        
        read_only_fields = ('thumbnail',)