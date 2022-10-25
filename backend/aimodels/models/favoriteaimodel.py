import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser
from .aimodel import AiModel

# T206. お気に入りAIモデルファイル
class    FavoriteAiModel(models.Model):
    class Meta():
        db_table = 'favorite_ai_models'
        verbose_name = _('Favorite AI model')
        verbose_name_plural = _('Favorite AI modes')

    def __str__(self):
        return self.ai_model.name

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
        related_name="favorites",
        on_delete=models.CASCADE,
    )

    # お気に入りフラグ
    is_favorite = models.BooleanField(
        verbose_name=_('is favorite'),
        default=True,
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
        related_name="updated_favorite_aimodels",
        on_delete=models.CASCADE,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="created_favorite_aimodels",
        on_delete=models.CASCADE,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="deleted_favorite_aimodels",
        on_delete=models.CASCADE,
    )