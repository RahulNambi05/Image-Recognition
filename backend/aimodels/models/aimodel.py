import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser
from .contract import Contract

# T200. AIモデル
class    AiModel(models.Model):

    class Meta:
        db_table = 'ai_models'
        verbose_name = _('AI model')
        verbose_name_plural = _('AI models')

    def __str__(self):
        return self.name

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
        related_name="ai_models",
        on_delete=models.CASCADE,
    )

    # モデル名
    name = models.CharField(
        verbose_name=_('name'),
        max_length=256,
    )

    # 概要
    overview = models.TextField(
        verbose_name=_('overview'),
        max_length=1024,
        null=True,
        blank=True,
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

    # 分割時にラップさせる割合
    tile_overlap_ratio = models.FloatField(
        verbose_name=_('tile overlap ratio'),
        default=0.15,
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

    # OCR実行
    ocr_run = models.BooleanField(
        verbose_name=_('ocr run'),
        default=False,
    )

    # OCR言語
    ocr_language = models.CharField(
        verbose_name=_('ocr language'),
        max_length=32,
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
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="updated_aimodels",
        on_delete=models.SET_NULL,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="created_aimodels",
        on_delete=models.SET_NULL,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="deleted_aimodels",
        on_delete=models.SET_NULL,
    )