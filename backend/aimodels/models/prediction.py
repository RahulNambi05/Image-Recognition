import os
import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from users.models import CustomUser
from .aimodel import AiModel
from .building import Building
from PIL import Image
from io import BytesIO
from django.core.files.base import ContentFile

# ファイル名uuidで生成する
def get_image_path(instance, filename):
    name = str(uuid.uuid4()).replace('-', '')
    extension = os.path.splitext(filename)[-1]
    return 'ai_models/{0}/predictions/{1}{2}'.format(instance.ai_model.id, name, extension)

# T204. 推論
class    Prediction(models.Model):

    class Meta():
        db_table = 'predictions'
        verbose_name = _('Prediction')
        verbose_name_plural = _('Predictions')

    def __str__(self):
        return self.ai_model.name + " " + self.file_name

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
        related_name="predictions",
        on_delete=models.CASCADE,
    )

    # 物件
    building = models.ForeignKey(
        to=Building,
        related_name="predictions",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        verbose_name=_('building'),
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

    # 画像
    image = models.ImageField(
        verbose_name=_('image'),
        upload_to=get_image_path,
    )

    # 画像サムネイル
    thumbnail = models.ImageField(
        verbose_name=_('thumbnail'),
        max_length=200,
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
        related_name="updated_predictions",
        on_delete=models.SET_NULL,
    )

    # 作成ユーザー
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="created_predictions",
        on_delete=models.SET_NULL,
    )

    # 削除ユーザー
    deleted_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        blank=True,
        default=None,
        related_name="deleted_predictions",
        on_delete=models.SET_NULL,
    )

    def save(self, *args, **kwargs):

        if not self.make_thumbnail():
            # set to a default thumbnail
            raise Exception('Could not create thumbnail - is the file type valid?')

        super(Prediction, self).save(*args, **kwargs)

    def make_thumbnail(self):

        image = Image.open(self.image)
        image.thumbnail((400,400), Image.ANTIALIAS)

        thumb_name, thumb_extension = os.path.splitext(self.image.name)
        thumb_extension = thumb_extension.lower()

        name = str(uuid.uuid4()).replace('-', '')
        thumb_filename = 'ai_models/{0}/predictions/thumbnail/{1}{2}'.format(self.ai_model.id, name, thumb_extension)

        if thumb_extension in ['.jpg', '.jpeg']:
            FTYPE = 'JPEG'
        elif thumb_extension == '.gif':
            FTYPE = 'GIF'
        elif thumb_extension == '.png':
            FTYPE = 'PNG'
        else:
            return False    # Unrecognized file type

        # Save thumbnail to in-memory file as StringIO
        temp_thumb = BytesIO()
        image.save(temp_thumb, FTYPE)
        temp_thumb.seek(0)

        # set save=False, otherwise it will run in an infinite loop
        self.thumbnail.save(thumb_filename, ContentFile(temp_thumb.read()), save=False)
        temp_thumb.close()

        return True