from rest_framework import serializers
from ..models.aimodel import AiModel
from users.serializers import UserSerializer
from . contract import ContractSerializer

# AiModel serializer
# AIモデル用シリアライザー
class AiModelSerializer(serializers.ModelSerializer):

    contract = ContractSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()

    class Meta:
        model = AiModel
        fields = ['id', 'contract', 'name', \
                'overview', 'image_tiling',	'tile_width', \
                'tile_height', 'rf_workspace_name', 'rf_project_name', \
                'updated_at', 'created_at', 'deleted_at', \
                'updated_by', 'created_by', 'deleted_by']
        
        read_only_fields = ('created_by',)
        write_only_fields = ('deleted_at', 'deleted_by',)

