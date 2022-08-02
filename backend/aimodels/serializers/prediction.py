from rest_framework import serializers
from ..models.prediction import Prediction
from users.serializers import UserSerializer
from . aimodel import AiModelSerializer

# Prediction serializer
# 推論用シリアライザー
class PredictionSerializer(serializers.ModelSerializer):

    class Meta:
        model = Prediction
        fields = ['id', 'ai_model', 'file_name', 'prediction', \
                'image', 'thumbnail', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']
            
        read_only_fields = ('thumbnail',)


