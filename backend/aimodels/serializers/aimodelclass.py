from rest_framework import serializers
from ..models.aimodel import AiModel
from ..models.aimodelclass import AiModelClass
from users.models import CustomUser

# AiModelClassList serializer for importing csv files
# CSVインポート用
class AiModelClassListSerializer(serializers.ListSerializer):
    def create(self, validated_data):
        result = [AiModelClass(**attrs) for attrs in validated_data]
        return AiModelClass.objects.bulk_create(result)

# AiModelClass serializer
# AIモデルクラス用シリアライザー
class AiModelClassSerializer(serializers.ModelSerializer):

    class Meta:
        model = AiModelClass
        fields = ['id', 'ai_model', 'name', 'common_name', \
        'thumbnail', \
        'color', 'remarks1', 'remarks2', 'learned_class', 'ocr_run', 'ocr_pre_rotate', \
        'updated_at', 'created_at', \
        'updated_by', 'created_by']
        list_serializer_class = AiModelClassListSerializer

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
            if updated_user:
                ret['updated_by_name'] =  f"{updated_user.last_name} {updated_user.first_name}"

        return ret