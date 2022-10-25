import os
import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser
from .aimodel import AiModel

# ファイル名uuidで生成する
def get_file_path(instance, filename):
    name = str(uuid.uuid4()).replace('-', '')
    extension = os.path.splitext(filename)[-1]
    if (extension == '.bin'):
        return 'ai_models/{0}/weights/{1}/{2}'.format(instance.ai_model.id, instance.sub_folder_name, filename)
    else:
        return 'ai_models/{0}/weights/{1}/{2}{3}'.format(instance.ai_model.id, instance.sub_folder_name, name, extension)


# T205. AIモデルファイル
class    AiModelFile(models.Model):
    class Meta():
        db_table = 'ai_model_files'
        verbose_name = _('AI model file')
        verbose_name_plural = _('AI model files')

    def __str__(self):
        return self.file_name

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
        related_name="model_files",
        on_delete=models.CASCADE,
    )

    # サブフォルダ名
    sub_folder_name = models.CharField(
        verbose_name=_('sub folder name'),
        max_length=256,
    )

    # ウェイトファイル名
    file_name = models.CharField(
        verbose_name=_('file name'),
        max_length=256,
    )

    # ウェイトファイル
    weight_file = models.FileField(
        verbose_name=_('weight file'),
        max_length=512,
        upload_to=get_file_path,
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
        related_name="updated_aimodel_files",
        on_delete=models.SET_NULL,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="created_aimodel_files",
        on_delete=models.SET_NULL,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="deleted_aimodel_files",
        on_delete=models.SET_NULL,
    )