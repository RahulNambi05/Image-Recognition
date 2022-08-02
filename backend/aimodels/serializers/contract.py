from rest_framework import serializers
from ..models.contract import Contract
from users.serializers import UserSerializer

# Contract serializer
# 契約用シリアライザー
class ContractSerializer(serializers.ModelSerializer):

    users = UserSerializer(many=True)
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()

    class Meta:
        model = Contract
        fields = ['id', 'company_name', 'company_name_kana', 'is_active', \
                'ai_model_max', 'user_max', 'rf_api_key', 'subscription_id', \
                'users', \
                'updated_at', 'created_at', 'deleted_at', \
                'updated_by', 'created_by', 'deleted_by']
        extra_kwargs = {
            'users': {'read_only': True},
            'deleted_at': {'write_only': True},
            'deleted_by': {'write_only': True},
        }
