from rest_framework import serializers
from ..models.annotation import Annotation
from users.serializers import UserSerializer
from . aimodel import AiModelSerializer

# Annotation serializer
# アノテーション用シリアライザー
class AnnotationSerializer(serializers.ModelSerializer):

    ai_model = AiModelSerializer()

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
        
        read_only_fields = ('created_by',)
        write_only_fields = ('deleted_at', 'deleted_by',)