from rest_framework import serializers
from ..models.aimodel import AiModel
from . aimodelclass import AiModelClasselSerializer
from . aimodelfile import AiModelFileSerializer
from . annotation import AnnotationSerializer
from django.conf import settings

# AiModel serializer
# AIモデル用シリアライザー
class AiModelSerializer(serializers.ModelSerializer):

    class Meta:
        model = AiModel
        fields = ['id', 'contract', 'name', \
                'overview', 'image_tiling',	'tile_width', 'tile_height', \
                'rf_workspace_name', 'rf_project_name', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # クラスの一覧を表示に追加
        # add classes
        ret['classes'] = AiModelClasselSerializer(instance=instance.classes, many=True).data
        ret['model_files'] = AiModelFileSerializer(instance=instance.model_files, many=True).data
        
        # 最後のアノテーションのサムネイル画像を取得する
        # get last annotation image
        annotations = AnnotationSerializer(instance=instance.annotations, many=True).data
        if len(annotations):
            ret['thumbnail'] = settings.SITE_URL + annotations[0]["thumbnail"]
        else:
            ret['thumbnail'] = ""

        return ret