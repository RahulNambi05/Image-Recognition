from rest_framework import serializers
from ..models.annotation import Annotation
from users.serializers import UserSerializer
from . aimodel import AiModelSerializer

# Annotation serializer
# アノテーション用シリアライザー
class AnnotationSerializer(serializers.HyperlinkedModelSerializer):

    ai_model = AiModelSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()
  
    class Meta:
        model = Annotation
        fields = ['id', 'ai_model', 'file_name', 'annotation', 'rf_uploaded', \
                'updated_at', 'created_at', 'deleted_at', \
                'updated_by', 'created_by', 'deleted_by']
        extra_kwargs = {
            'deleted_at': {'write_only': True},
            'deleted_by': {'write_only': True},
        }

