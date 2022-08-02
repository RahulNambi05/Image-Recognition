from rest_framework import serializers
from ..models.contract import Contract

# Contract serializer
# 契約用シリアライザー
class ContractSerializer(serializers.ModelSerializer):

    class Meta:
        model = Contract
        fields = ['id', 'company_name', 'company_name_kana', 'is_active', \
                'ai_model_max', 'user_max', 'rf_api_key', 'subscription_id', \
                'updated_at', 'created_at', \
                'updated_by', 'created_by']

