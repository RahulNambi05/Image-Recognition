from rest_framework import serializers
from ..models.favoriteaimodel import FavoriteAiModel
from users.serializers import UserSerializer
from . aimodel import AiModelSerializer

# FavoriteAiModel serializer
# お気に入りAIモデル用シリアライザー
class FavoriteAiModelSerializer(serializers.HyperlinkedModelSerializer):

    ai_model = AiModelSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()
  
    class Meta:
        model = FavoriteAiModel
        fields = ['id', 'ai_model',  \
            'updated_at', 'created_at', 'deleted_at', \
            'updated_by', 'created_by', 'deleted_by']
        extra_kwargs = {
            'deleted_at': {'write_only': True},
            'deleted_by': {'write_only': True},
        }

