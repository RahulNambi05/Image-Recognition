import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser
from .aimodelclass import AiModelClass

# T202. クラスペア
class    ClassPair(models.Model):

    class Meta():
        db_table = 'class_pairs'
        verbose_name = _('Class pair')
        verbose_name_plural = _('Class pairs')
        """
        constraints = [
            models.UniqueConstraint(fields=['main_class', 'set_class'], name='class_pair')
       ]
       """

    def __str__(self):
        return self.main_class.name + " " + self.set_class.name

    # ID
    id = models.UUIDField(
        verbose_name=_('id'),
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # クラスペア
    main_class = models.ForeignKey(
        verbose_name=_('main class'),
        to=AiModelClass,
        related_name="main_classes",
        on_delete=models.CASCADE,
    )

    # クラスペア
    set_class = models.ForeignKey(
        verbose_name=_('set class'),
        to=AiModelClass,
        related_name="set_classes",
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
    thresh_min = models.FloatField(
        verbose_name=_('thresh_min'),
        default=0.0,
    )

    # 閾値（最第値）
    thresh_max = models.FloatField(
        verbose_name=_('thresh_max'),
        default=1.0,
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
        related_name="updated_class_pairs",
        on_delete=models.SET_NULL,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="created_class_pairs",
        on_delete=models.SET_NULL,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="deleted_class_pairs",
        on_delete=models.SET_NULL,
    )