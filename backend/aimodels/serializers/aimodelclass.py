from rest_framework import serializers
from ..models.aimodelclass import AiModelClass

# AiModelClass serializer
# AIモデルクラス用シリアライザー
class AiModelClasselSerializer(serializers.ModelSerializer):

    class Meta:
        model = AiModelClass
        fields = ['id', 'ai_model', 'name', 'common_name', \
        'color', 'remarks1', 'remarks2', \
        'updated_at', 'created_at', 'deleted_at', \
        'updated_by', 'created_by', 'deleted_by']

        read_only_fields = ('created_by',)
        write_only_fields = ('deleted_at', 'deleted_by',)