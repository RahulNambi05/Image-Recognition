from rest_framework import serializers
from ..models.aimodel import AiModel
from users.serializers import UserSerializer
from . contract import ContractSerializer
from .aimodelclass import AiModelClasselSerializer

# AiModel serializer
# AIモデル用シリアライザー
class AiModelSerializer(serializers.ModelSerializer):

    contract = ContractSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()
    classes = AiModelClasselSerializer(many=True)

    class Meta:
        model = AiModel
        fields = ['id', 'contract', 'name', \
                'overview', 'classes', 'image_tiling',	'tile_width', \
                'tile_height', 'rf_workspace_name', 'rf_project_name', \
                'updated_at', 'created_at', 'deleted_at', \
                'updated_by', 'created_by', 'deleted_by']
        extra_kwargs = {
            'classes': {'read_only': True},
            'deleted_at': {'write_only': True},
            'deleted_by': {'write_only': True},
        }

