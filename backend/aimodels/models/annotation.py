import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser
from .aimodel import AiModel

# T203. アノテーション
class	Annotation(models.Model):

	class Meta():
		db_table = 'annotations'
		verbose_name = _('Annotation')
		verbose_name_plural = _('Annotations')

	def __str__(self):
		return self.file_name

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
		to=CustomUser,
		null=True,
		blank=True,
		default=None,
		related_name="annotation_updated_by",
		on_delete=models.CASCADE,
	)

	# 作成ユーザー
	created_by = models.ForeignKey(
		to=CustomUser,
		related_name="annotation_created_by",
		on_delete=models.CASCADE,
	)

	# 削除ユーザー
	deleted_by = models.ForeignKey(
		to=CustomUser,
		null=True,
		blank=True,
		default=None,
		related_name="annotation_deleted_by",
		on_delete=models.CASCADE,
	)