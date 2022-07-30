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

# Contract serializer
# 契約用シリアライザー
class ContractSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = Contract
		fields = ['id', 'company_name', 'company_name_kana', 'is_active', \
			'ai_model_max', 'user_max', 'rf_api_key', 'subscription_id', \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

# AiModel serializer
# AIモデル用シリアライザー
class AiModelSerializer(serializers.HyperlinkedModelSerializer):
	
	contract = serializers.SlugRelatedField(many=False, read_only=True, slug_field='id')
	created_by = serializers.SlugRelatedField(many=False, read_only=True, slug_field='id')
	updated_by = serializers.SlugRelatedField(many=False, read_only=True, slug_field='id')
	deleted_by = serializers.SlugRelatedField(many=False, read_only=True, slug_field='id')
	
	class Meta:
		model = AiModel
		fields = ['id', 'contract', 'name', \
			'overview', 'image_tiling',	'tile_width', \
			'tile_height', 'rf_workspace_name', 'rf_project_name', \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

# AiModelClass serializer
# AIモデルクラス用シリアライザー
class AiModelClasselSerializer(serializers.HyperlinkedModelSerializer):
	class Meta:
		model = AiModelClass
		fields = ['id', 'ai_model', 'name', 'common_name', \
			'color', 'remarks1', 'remarks2', \
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']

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