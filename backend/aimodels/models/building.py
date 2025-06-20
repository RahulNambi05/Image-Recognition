import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.db import transaction
from users.models import CustomUser
from .contract import Contract

# 300. 物件
class    Building(models.Model):

    class Meta:
        db_table = 'buildings'
        verbose_name = _('Building')
        verbose_name_plural = _('Building')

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
        related_name="buildings",
        on_delete=models.CASCADE,
        verbose_name=_('contract'),
    )

    # 物件名
    name = models.CharField(
        verbose_name=_('name'),
        max_length=256,
    )

    # 設計会社
    design_company = models.CharField(
        verbose_name=_('design_company'),
        max_length=256,
        null=True,
        blank=True,
    )

    # ステータス
    status = models.SmallIntegerField(
        verbose_name=_('status'),
        default=0,
    )

    # 作成日時
    created_at = models.DateTimeField(
        verbose_name=_('created at'),
        auto_now_add=True,
    )

    # 更新日時
    updated_at = models.DateTimeField(
        verbose_name=_('updated at'),
        auto_now=True,
        null=True,
    )

    # 削除日時
    deleted_at = models.DateTimeField(
        verbose_name=_('deleted at'),
        null=True,
        blank=True,
        default=None,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        verbose_name=_('created by'),
        null=True,
        blank=True,
        default=None,
        related_name="created_buildings",
        on_delete=models.SET_NULL,
    )

    # 更新ユーザー
    updated_by = models.ForeignKey(
        to=CustomUser,
        verbose_name=_('updated by'),
        null=True,
        blank=True,
        default=None,
        related_name="updated_buildings",
        on_delete=models.SET_NULL,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        verbose_name=_('deleted by'),
        null=True,
        blank=True,
        default=None,
        related_name="deleted_buildings",
        on_delete=models.SET_NULL,
    )

def create_initial_building(sender, **kwargs):
    """ migrate実行時に初期データを作成する

    post_migrateのコールバック関数
    """
    # ロールバック時はスキップ
    [(_, is_callback)] = kwargs['plan']
    if is_callback:
         return
    from .aimodel import AiModel
    from .prediction import Prediction

    # 契約を全て取得
    contracts=Contract.objects.all()
    with transaction.atomic():
        for contract in contracts:
            # 契約ごとに初期物件を作成
            building, _ = Building.objects.get_or_create(contract=contract,name='未割当')
            # 契約ごとの推論結果を取得
            aimodels = AiModel.objects.filter(contract=contract)
            predictions = Prediction.objects.filter(ai_model__in=aimodels)
            updates = []
            for prediction in predictions:
                # 未割当物件として登録
                prediction.building = building
                updates.append(prediction)
            Prediction.objects.bulk_update(updates, fields=['building'])
