from rest_framework import serializers
from ..models.prediction import Prediction
from users.serializers import UserSerializer
from . aimodel import AiModelSerializer

# Prediction serializer
# 推論用シリアライザー
class PredictionSerializer(serializers.ModelSerializer):

    ai_model = AiModelSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()
  
    class Meta:
        model = Prediction
        fields = ['id', 'ai_model', 'file_name', 'prediction', \
            'updated_at', 'created_at', 'deleted_at', \
            'updated_by', 'created_by', 'deleted_by']
            
        read_only_fields = ('created_by',)
        write_only_fields = ('deleted_at', 'deleted_by',)

