import os
import json
from rest_framework import serializers
from ..models.aimodel import AiModel
from ..models.prediction import Prediction
from . aimodelclass import AiModelClassSerializer
from . aimodelfile import AiModelFileSerializer
from django.conf import settings
from users.models import CustomUser

# AiModel serializer
# AIモデル用シリアライザー
class AiModelSerializer(serializers.ModelSerializer):

    class Meta:
        model = AiModel
        fields = ['id', 'contract', 'name', \
                'overview', 'image_tiling',	'tile_width', 'tile_height', 'tile_overlap_ratio', \
                'rf_workspace_name', 'rf_project_name', 'ocr_run', 'ocr_language', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # クラスの一覧を表示に追加
        # add classes
        ret['classes'] = AiModelClassSerializer(instance=instance.classes.filter(deleted_at__isnull=True), many=True).data
        for index ,value in enumerate(ret['classes']):
            if value['thumbnail'] != '':
                ret['classes'][index]['thumbnail'] = settings.SITE_URL + str(ret['classes'][index]['thumbnail'])

        ret['model_files'] = AiModelFileSerializer(instance=instance.model_files.filter(deleted_at__isnull=True).order_by('-created_at'), many=True).data

        for index ,value in enumerate(ret['model_files']):
            if value['weight_file'] != '':
                ret['model_files'][index]['weight_file'] = settings.SITE_URL + str(ret['model_files'][index]['weight_file'])



        # 最後の推論のサムネイル画像を取得する
        # get last annotation image
        last_prediction = Prediction.objects.filter(ai_model=instance, deleted_at__isnull=True).order_by('-created_at').first()
        if last_prediction:
            ret['thumbnail'] = settings.SITE_URL + settings.MEDIA_URL + str(last_prediction.thumbnail)
        else:
            ret['thumbnail'] = ""

        # 登録者
        # created_by
        ret['created_by_name'] = ""
        if instance.created_by:
            created_user = CustomUser.objects.get(id=instance.created_by.id)
            if created_user:
                ret['created_by_name'] =  f"{created_user.last_name} {created_user.first_name}"

        # 更新者
        # updated_by
        ret['updated_by_name'] = ""
        if instance.updated_by:
            updated_user = CustomUser.objects.get(id=instance.updated_by.id)
            if updated_user:
                ret['updated_by_name'] =  f"{updated_user.last_name} {updated_user.first_name}"

        return ret