from rest_framework import serializers
from ..models.aimodel import AiModel
from ..models.building import Building
from ..models.prediction import Prediction
from users.models import CustomUser

# Prediction serializer for bulk request
# 一括処理用
class PredictionListSerializer(serializers.ListSerializer):
    def create(self, validated_data):
        result = [Prediction(**attrs) for attrs in validated_data]
        return Prediction.objects.bulk_create(result)

    def update(self, instances, validated_data):
        ret = []
        for instance, data in zip(instances, validated_data):
            ret.append(self.child.update(instance, data))
        return ret

# Prediction serializer
# 推論用シリアライザー
class PredictionSerializer(serializers.ModelSerializer):
    thumbnail = serializers.ImageField(allow_empty_file=True, required=False)

    class Meta:
        model = Prediction
        fields = ['id', 'ai_model', 'building', 'file_name', 'prediction', \
                'image', 'thumbnail', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']

        list_serializer_class = PredictionListSerializer

    def to_representation(self, instance):
        ret = super().to_representation(instance)

        # AIモデル名
        ret['ai_model_name'] = ""
        ai_model = AiModel.objects.get(id=instance.ai_model.id)
        if ai_model:
            ret['ai_model_name'] = ai_model.name

        # 物件名
        ret['building_name'] = ""
        building = Building.objects.get(id=instance.building.id)
        if building:
            ret['building_name'] = building.name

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

