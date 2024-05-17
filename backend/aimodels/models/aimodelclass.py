import uuid
import os
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser
from .aimodel import AiModel

# ファイル名uuidで生成する
def get_image_path(instance, filename):
    name = str(uuid.uuid4()).replace('-', '')
    extension = os.path.splitext(filename)[-1]
    return 'ai_models/{0}/classes/{1}{2}'.format(instance.ai_model.id, name, extension)

# T201. クラス
class    AiModelClass(models.Model):

    class Meta():
        db_table = 'classes'
        verbose_name = _('Class')
        verbose_name_plural = _('Classes')
        ordering = ['name']

    def __str__(self):
        return f'{self.ai_model.name} {self.name}'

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
        related_name="classes",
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

    # 画像サムネイル
    thumbnail = models.ImageField(
        verbose_name=_('thumbnail'),
        upload_to=get_image_path,
        null=True,
        blank=True,
        default=None,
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

    # 学習済みクラスフラグ（2024/04/26）
    learned_class = models.BooleanField(
        verbose_name=_('learned class'),
        default=True,
    )

    # OCR実行
    ocr_run = models.BooleanField(
        verbose_name=_('ocr run'),
        default=False,
    )

    # OCR実行前画像回転
    ocr_pre_rotate = models.SmallIntegerField(
        verbose_name=_('ocr pre rotate'),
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
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="updated_aimodel_classes",
        on_delete=models.SET_NULL,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="created_aimodel_classes",
        on_delete=models.SET_NULL,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="deleted_aimodel_classes",
        on_delete=models.SET_NULL,
    )
