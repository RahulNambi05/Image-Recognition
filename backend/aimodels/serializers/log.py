from rest_framework import serializers
from ..models.log import Log


# Log serializer
# ログ用シリアライザー
class LogSerializer(serializers.HyperlinkedModelSerializer):

    class Meta:
        model = Log
        fields = ['id', 'date', 'company_name', 'user_name', \
            'type', 'function', 'detail']
