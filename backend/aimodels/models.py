import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import User

# T800. 契約
class	Contract(models.Model):

	class Meta:
		db_table = 'contracts'
		verbose_name = _('Contract')
		verbose_name_plural = _('Contracts')

	# ID
	id = models.UUIDField(
		verbose_name=_('id'),
		primary_key=True,
		default=uuid.uuid4,
		editable=False,
    )

	# 会社名
	company_name = models.CharField(
		verbose_name=_('company name'),
		max_length=128,
	)

	# 会社名ふりがな
	company_name_kana = models.CharField(
		verbose_name=_('company name kana'),
		max_length=256,
	)
	# 有効・無効
	is_active = models.BooleanField(
		verbose_name=_('is active'),
		default=True,
	)

	# モデル生成可能数
	ai_model_max = models.PositiveSmallIntegerField(
		verbose_name=_('ai model max'),
		default=5,
	)

	# 利用者上限数
	user_max = models.PositiveSmallIntegerField(
		verbose_name=_('user max'),
		default=5,
	)

	# Roboflow APIキー
	rf_api_key = models.CharField(
		verbose_name=_('rf api key'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# サブスクリプションID
	subscription_id = models.CharField(
		verbose_name=_('subscription id'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# 更新日時
	updated_at = models.DateTimeField(
		verbose_name=_('updated at'),
		auto_now=True,
		null=True,
	)

	# 作成日時
	created_at = models.DateTimeField(
		verbose_name=_('created at'),
		auto_now_add=True,
	)

	# 削除日時
	deleted_at = models.DateTimeField(
		verbose_name=_('deleted at'),
		null=True,
		blank=True,
		default=None,
	)

	# 更新ユーザー
	updated_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="contract_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=User,
		related_name="contract_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="contract_deleted_by",
		on_delete=models.CASCADE,
	)

# T200. AIモデル
class	AiModel(models.Model):

	class Meta:
		db_table = 'ai_models'
		verbose_name = _('AI model')
		verbose_name_plural = _('AI models')

	# ID
	id = models.UUIDField(
		verbose_name=_('id'),
		primary_key=True,
		default=uuid.uuid4,
		editable=False,
    )

	# 契約
	contract = models.ForeignKey(
		to=Contract,
		related_name="ai_model_contact",
		on_delete=models.CASCADE,
	)
	# モデル名
	name = models.CharField(
		verbose_name=_('name'),
		max_length=256,
	)

	# ウェイトファイル名
	weight_file = models.CharField(
		verbose_name=_('weight file'),
		max_length=256,
	)

	# 概要
	overview = models.TextField(
		verbose_name=_('overview'),
		max_length=1024,
		null=True,
		blank=True,
	)

	# お気に入り
	favorite = models.BooleanField(
		verbose_name=_('favorite'),
		default=False,
	)

	# 画像分割
	image_tiling = models.BooleanField(
		verbose_name=_('image tiling'),
		default=False,
	)

	# 画像分割幅
	tile_width = models.PositiveSmallIntegerField(
		verbose_name=_('tile width'),
		default=0,
	)

	# 画像分割高さ
	tile_height = models.PositiveSmallIntegerField(
		verbose_name=_('tile height'),
		default=0,
	)

	# Roboflow ワークスペース名
	rf_workspace_name = models.CharField(
		verbose_name=_('rf workspace name'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# Roboflow プロジェクト名
	rf_project_name = models.CharField(
		verbose_name=_('rf project name'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# 更新日時
	updated_at = models.DateTimeField(
		verbose_name=_('updated at'),
		auto_now=True,
		null=True,
	)

	# 作成日時
	created_at = models.DateTimeField(
		verbose_name=_('created at'),
		auto_now_add=True,
	)

	# 削除日時
	deleted_at = models.DateTimeField(
		verbose_name=_('deleted at'),
		null=True,
		blank=True,
		default=None,
	)

	# 更新ユーザー
	updated_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="ai_model_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=User,
		related_name="ai_model_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="ai_model_deleted_by",
		on_delete=models.CASCADE,
	)

# T201. クラス
class	AiModelClass(models.Model):

	class Meta():
		db_table = 'classes'
		verbose_name = _('class')
		verbose_name_plural = _('classes')

	# ID
	id = models.PositiveIntegerField(
		verbose_name=_('id'),
		primary_key=True,
		editable=False,
    )

	# AI model
	ai_model = models.ForeignKey(
		to=AiModel,
		related_name="class_ai_model",
		on_delete=models.CASCADE,
	)

	# クラス名
	name = models.CharField(
		verbose_name=_('name'),
		max_length=64,
	)

	# タイトル
	common_name = models.CharField(
		verbose_name=_('common name'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# 色
	color = models.CharField(
		verbose_name=_('color'),
		max_length=10,
	)

	# 備考1
	remarks1 = models.CharField(
		verbose_name=_('remarks1'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# 備考2
	remarks2 = models.CharField(
		verbose_name=_('remarks2'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# 更新日時
	updated_at = models.DateTimeField(
		verbose_name=_('updated at'),
		auto_now=True,
		null=True,
		blank=True,
	)

	# 作成日時
	created_at = models.DateTimeField(
		verbose_name=_('created at'),
		auto_now_add=True,
	)

	# 削除日時
	deleted_at = models.DateTimeField(
		verbose_name=_('deleted at'),
		null=True,
		blank=True,
		default=None,
	)

	# 更新ユーザー
	updated_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="class_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=User,
		related_name="class_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="class_deleted_by",
		on_delete=models.CASCADE,
	)

# T202. クラスペア
class	ClassPair(models.Model):

	class Meta():
		db_table = 'class_pairs'
		verbose_name = _('class pair')
		verbose_name_plural = _('class pairs')
		constraints = [
			models.UniqueConstraint(fields=['main_class', 'set_class'], name='class_pair')
       ]

	# ID
	id = models.PositiveIntegerField(
		verbose_name=_('id'),
		primary_key=True,
		editable=False,
    )

	# クラスペア
	main_class = models.ForeignKey(
		verbose_name=_('main class'),
		to=AiModelClass,
		related_name="class_pair_main_class",
		on_delete=models.CASCADE,
    )

	# クラスペア
	set_class = models.ForeignKey(
		verbose_name=_('set class'),
		to=AiModelClass,
		related_name="class_pair_set_class",
		on_delete=models.CASCADE,
    )

	# 備考
	remarks = models.CharField(
		verbose_name=_('remarks'),
		max_length=64,
		null=True,
		blank=True,
		default=None,
	)

	# 閾値（最小値）
	thresh_min = models.PositiveSmallIntegerField(
		verbose_name=_('thresh_min'),
		default=0,
	)

	# 閾値（最第値）
	thresh_max = models.PositiveSmallIntegerField(
		verbose_name=_('thresh_max'),
		default=0,
	)

	# 更新日時
	updated_at = models.DateTimeField(
		verbose_name=_('updated at'),
		auto_now=True,
		null=True,
		blank=True,
	)

	# 作成日時
	created_at = models.DateTimeField(
		verbose_name=_('created at'),
		auto_now_add=True,
	)

	# 削除日時
	deleted_at = models.DateTimeField(
		verbose_name=_('deleted at'),
		null=True,
		blank=True,
		default=None,
	)

	# 更新ユーザー
	updated_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="class_pair_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=User,
		related_name="class_pair_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="class_pair_deleted_by",
		on_delete=models.CASCADE,
	)

# T203. アノテーション
class	Annotation(models.Model):

	class Meta():
		db_table = 'annotations'
		verbose_name = _('annotation')
		verbose_name_plural = _('annotations')

	# ID
	id = models.UUIDField(
		verbose_name=_('id'),
		primary_key=True,
		default=uuid.uuid4,
		editable=False,
    )

	# AI model
	ai_model = models.ForeignKey(
		to=AiModel,
		related_name="annotation_ai_model",
		on_delete=models.CASCADE,
	)

	# ファイル名
	file_name = models.CharField(
		verbose_name=_('file name'),
		max_length=512,
	)

	# アノテーション
	annotation = models.JSONField(
		verbose_name=_('annotation'),
	)

	# Roboflowアップロード状況
	rf_uploaded = models.BooleanField(
		verbose_name=_('rf uploaded'),
		default=False,
	)

	# 更新日時
	updated_at = models.DateTimeField(
		verbose_name=_('updated at'),
		auto_now=True,
		null=True,
		blank=True,
	)

	# 作成日時
	created_at = models.DateTimeField(
		verbose_name=_('created at'),
		auto_now_add=True,
	)

	# 削除日時
	deleted_at = models.DateTimeField(
		verbose_name=_('deleted at'),
		null=True,
		blank=True,
		default=None,
	)

	# 更新ユーザー
	updated_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="annotation_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=User,
		related_name="annotation_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="annotation_deleted_by",
		on_delete=models.CASCADE,
	)

# T204. 推論
class	Prediction(models.Model):

	class Meta():
		db_table = 'predictions'
		verbose_name = _('prediction')
		verbose_name_plural = _('predictions')

	# ID
	id = models.UUIDField(
		verbose_name=_('id'),
		primary_key=True,
		default=uuid.uuid4,
		editable=False,
    )

	# AI model
	ai_model = models.ForeignKey(
		to=AiModel,
		related_name="prediction_ai_model",
		on_delete=models.CASCADE,
	)

	# ファイル名
	file_name = models.CharField(
		verbose_name=_('file name'),
		max_length=512,
	)

	# 推論結果
	prediction = models.JSONField(
		verbose_name=_('annotation'),
	)

	# 更新日時
	updated_at = models.DateTimeField(
		verbose_name=_('updated at'),
		auto_now=True,
		null=True,
		blank=True,
	)

	# 作成日時
	created_at = models.DateTimeField(
		verbose_name=_('created at'),
		auto_now_add=True,
	)

	# 削除日時
	deleted_at = models.DateTimeField(
		verbose_name=_('deleted at'),
		null=True,
		blank=True,
		default=None,
	)

	# 更新ユーザー
	updated_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="prediction_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=User,
		related_name="prediction_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="prediction_deleted_by",
		on_delete=models.CASCADE,
	)

# T205. AIモデルファイル
class	AiModelFile(models.Model):
	class Meta():
		db_table = 'ai_model_files'
		verbose_name = _('ai model file')
		verbose_name_plural = _('ai_model_files')

	# ID
	id = models.UUIDField(
		verbose_name=_('id'),
		primary_key=True,
		default=uuid.uuid4,
		editable=False,
    )

	# 有効・無効
	is_active = models.BooleanField(
		verbose_name=_('is_active'),
		default=False,
	)

	# AI model
	ai_model = models.ForeignKey(
		to=AiModel,
		related_name="ai_model_file_ai_model",
		on_delete=models.CASCADE,
	)

	# ウェイトファイル名
	file_name = models.CharField(
		verbose_name=_('file name'),
		max_length=256,
	)

	# 更新日時
	updated_at = models.DateTimeField(
		verbose_name=_('updated at'),
		auto_now=True,
		null=True,
		blank=True,
	)

	# 作成日時
	created_at = models.DateTimeField(
		verbose_name=_('created at'),
		auto_now_add=True,
	)

	# 削除日時
	deleted_at = models.DateTimeField(
		verbose_name=_('deleted at'),
		null=True,
		blank=True,
		default=None,
	)

	# 更新ユーザー
	updated_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="ai_model_file_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=User,
		related_name="ai_model_file_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=User,
		null=True,
		blank=True,
		default=None,
		related_name="ai_model_file_deleted_by",
		on_delete=models.CASCADE,
	)

# T900. 操作ログ
class	Log(models.Model):

	class Meta():
		db_table = 'logs'
		verbose_name = _('log')
		verbose_name_plural = _('logs')

	# ID
	id = models.PositiveIntegerField(
		verbose_name=_('id'),
		primary_key=True,
		editable=False,
    )

	# 操作日時
	date = models.DateTimeField(
		verbose_name=_('date'),
	)

	# 組織名
	company_name = models.CharField(
		verbose_name=_('company name'),
		max_length=256,
	)

	# 利用者名
	user_name = models.CharField(
		verbose_name=_('user name'),
		max_length=256,
	)

	# 区分
	type = models.SmallIntegerField(
		verbose_name=_('type'),
	)

	# 機能
	function = models.CharField(
		verbose_name=_('function'),
		max_length=32,
	)

	# 詳細
	detail = models.CharField(
		verbose_name=_('detail'),
		max_length=512,
		null=True,
		blank=True,
		default=None,
	)