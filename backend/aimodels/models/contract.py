import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser

# T800. 契約
class    Contract(models.Model):

    class Meta:
        db_table = 'contracts'
        verbose_name = _('Contract')
        verbose_name_plural = _('Contracts')

    def __str__(self):
        return self.company_name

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
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="updated_contracts",
        on_delete=models.SET_NULL,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="created_contracts",
        on_delete=models.SET_NULL,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="deleted_contracts",
        on_delete=models.SET_NULL,
    )