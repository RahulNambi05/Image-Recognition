from rest_framework import serializers
from ..models.aimodel import AiModel
from ..models.annotation import Annotation
from .aimodel import AiModelSerializer
from users.models import CustomUser

# Annotation serializer
# アノテーション用シリアライザー
class AnnotationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Annotation
        fields = ['id', 'ai_model', 'file_name', 'annotation', 'rf_uploaded', \
                'image', 'thumbnail', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']
        """
        extra_kwargs = {
            'thumbnail': {'required': False},
            'created_by': {'required': False},
        }
        """

        read_only_fields = ('thumbnail',)

    def to_representation(self, instance):
        ret = super().to_representation(instance)

        # AIモデル名
        ret['ai_model_name'] = ""
        ai_model = AiModel.objects.get(id=instance.ai_model.id)
        if ai_model:
            ret['ai_model_name'] = ai_model.name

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
            if created_user:
                ret['updated_by_name'] =  f"{updated_user.last_name} {updated_user.first_name}"

        return ret