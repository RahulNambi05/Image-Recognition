from rest_framework import serializers
from ..models.favoriteaimodel import FavoriteAiModel

# FavoriteAiModel serializer
# お気に入りAIモデル用シリアライザー
class FavoriteAiModelSerializer(serializers.ModelSerializer):

    class Meta:
        model = FavoriteAiModel
        fields = ['id', 'ai_model', 'is_favorite', \
            'updated_at', 'created_at', \
            'updated_by', 'created_by']
