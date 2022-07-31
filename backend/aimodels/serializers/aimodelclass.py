from rest_framework import serializers
from ..models.aimodelclass import AiModelClass
from users.serializers import UserSerializer
from . aimodel import AiModelSerializer

# AiModelClass serializer
# AIモデルクラス用シリアライザー
class AiModelClasselSerializer(serializers.HyperlinkedModelSerializer):

    ai_model = AiModelSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()
  
    class Meta:
        model = AiModelClass
        fields = ['id', 'ai_model', 'name', 'common_name', \
        'color', 'remarks1', 'remarks2', \
        'updated_at', 'created_at', 'deleted_at', \
        'updated_by', 'created_by', 'deleted_by']
        extra_kwargs = {
            'deleted_at': {'write_only': True},
            'deleted_by': {'write_only': True},
        }

