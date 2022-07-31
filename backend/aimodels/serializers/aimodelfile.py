from rest_framework import serializers
from ..models.aimodelfile import AiModelFile
from users.serializers import UserSerializer
from . aimodel import AiModelSerializer

# AiModelFile serializer
# AIモデルファイル用シリアライザー
class AiModelFileSerializer(serializers.HyperlinkedModelSerializer):

    ai_model = AiModelSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()
  
    class Meta:
        model = AiModelFile
        fields = ['id', 'is_active', 'ai_model', 'file_name', \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']
        extra_kwargs = {
            'deleted_at': {'write_only': True},
            'deleted_by': {'write_only': True},
        }

