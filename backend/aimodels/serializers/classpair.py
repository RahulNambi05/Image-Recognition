from rest_framework import serializers
from ..models.classpair import ClassPair
from ..models.aimodelclass import AiModelClass
from users.models import CustomUser

# ClassPair serializer
# クラスペア用シリアライザー
class ClassPairSerializer(serializers.ModelSerializer):

    class Meta:
        model = ClassPair
        fields = ['id', 'main_class', 'set_class', 'remarks', \
            'thresh_min', 'thresh_max',
            'updated_at', 'created_at', \
            'updated_by', 'created_by']

    def to_representation(self, instance):
        ret = super().to_representation(instance)

        # メインクラス名
        ret["main_class_name"] = ""
        if instance.main_class:
            main_class = AiModelClass.objects.get(id=instance.main_class.id)
            if main_class:
                ret["main_class_name"] = main_class.name

        # ペアクラス名
        ret["set_class_name"] = ""
        if instance.set_class:
            set_class = AiModelClass.objects.get(id=instance.set_class.id)
            if set_class:
                ret["set_class_name"] = set_class.name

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