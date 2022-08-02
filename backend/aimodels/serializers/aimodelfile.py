from rest_framework import serializers
from ..models.aimodelfile import AiModelFile

# AiModelFile serializer
# AIモデルファイル用シリアライザー
class AiModelFileSerializer(serializers.ModelSerializer):

    class Meta:
        model = AiModelFile
        fields = ['id', 'is_active', 'ai_model', 'file_name', 'weight_file', \
			'updated_at', 'created_at', \
			'updated_by', 'created_by']


