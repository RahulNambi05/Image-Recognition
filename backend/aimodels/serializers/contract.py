from rest_framework import serializers
from ..models.contract import Contract
from users.models import CustomUser

# Contract serializer
# 契約用シリアライザー
class ContractSerializer(serializers.ModelSerializer):

    class Meta:
        model = Contract
        fields = ['id', 'company_name', 'company_name_kana', 'is_active', \
                'ai_model_max', 'user_max', 'rf_api_key', 'subscription_id', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']
    """
    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # 契約ユーザーを表示する
        # add users
        ret['users'] = UserSerializer(instance=instance.users, many=True).data
        return ret
    """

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
            if created_user:
                ret['updated_by_name'] =  f"{updated_user.last_name} {updated_user.first_name}"

        return ret