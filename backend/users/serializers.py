from .models import CustomUser
from django.contrib.auth.hashers import make_password
from django.contrib.auth.models import Group
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from aimodels.serializers.contract import ContractSerializer
from aimodels.models.contract import Contract
from django.utils.translation import gettext_lazy as _

# User serializer
# ユーザー用シリアライザー
class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = CustomUser
        fields = ['id', 'last_name', 'first_name', 'email', 'password', \
                    'groups', 'contract', \
                    'is_staff', 'is_superuser']
        extra_kwargs = {
            'password': {'write_only': True},
        }
        # read_only_fields = ('contract',)

    def validate_password(self, value):
        """
        ハッシュ値に変換する
        make password hash
        """
        if value != self.initial_data['password_confirm']:
            raise serializers.ValidationError(_('confirm password does not match'))
        return make_password(value)

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        # 契約情報を追加
        # add contract
        if not instance.is_superuser:
            contract = Contract.objects.get(id=instance.contract.id)
            if contract:
                ret['contract'] = contract.id
                ret['contract_users'] = contract.user_max
                ret['contract_models'] = contract.ai_model_max
                ret['company_name'] = contract.company_name
        return ret

# Group serializer
# グループ用シリアライザー
class GroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = Group
        fields = ['url', 'name']


# custom obtain token serializer
# createトークンにユーザー情報を含める
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        refresh = self.get_token(self.user)

        data['refresh'] = str(refresh)
        data['access'] = str(refresh.access_token)

        # ユーザーIDを含める
        # add user id
        data['user_id'] = str(self.user.id)

        return data
