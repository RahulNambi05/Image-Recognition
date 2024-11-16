from rest_framework import serializers
from ..models.building import Building
from users.models import CustomUser

# Building serializer
# 物件用シリアライザー
class BuildingSerializer(serializers.ModelSerializer):

    class Meta:
        model = Building
        fields = ['id', 'contract', 'name', 'design_company', 'status', \
                'updated_at', 'created_at', 'updated_by', 'created_by']

    def to_representation(self, instance):
        ret = super().to_representation(instance)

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