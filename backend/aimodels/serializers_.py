from .models.contract import Contract
from .models.aimodel import AiModel
from .models.aimodelclass import AiModelClass
from .models.aimodelfile import AiModelFile
from .models.favoriteaimodel import FavoriteAiModel
from .models.annotation import Annotation
from .models.classpair import ClassPair
from .models.prediction import Prediction
from .models.log import Log
from rest_framework import serializers




# ClassPair serializer
# クラスペア用シリアライザー
class ClassPairSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = ClassPair
		fields = ['id', 'main_class', 'set_class', 'remarks', \
			'thresh_min', 'thresh_max',
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

# Annotation serializer
# アノテーション用シリアライザー
class AnnotationSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = Annotation
		fields = ['id', 'ai_model', 'file_name', 'annotation', 'rf_uploaded', \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

# Prediction serializer
# 推論用シリアライザー
class PredictionSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = Prediction
		fields = ['id', 'ai_model', 'file_name', 'prediction', \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

# AiModelFile serializer
# AIモデルファイル用シリアライザー
class AiModelFileSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = AiModelFile
		fields = ['id', 'is_active', 'ai_model', 'file_name', \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

# FavoriteAiModel serializer
# お気に入りAIモデル用シリアライザー
class FavoriteAiModelSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = FavoriteAiModel
		fields = ['id', 'ai_model',  \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

# Log serializer
# ログ用シリアライザー
class LogSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = Log
		fields = ['id', 'date', 'company_name', 'user_name', \
			'type', 'function', 'detail']