from rest_framework import serializers
from ..models.classpair import ClassPair

# ClassPair serializer
# クラスペア用シリアライザー
class ClassPairSerializer(serializers.ModelSerializer):

    class Meta:
        model = ClassPair
        fields = ['id', 'main_class', 'set_class', 'remarks', \
			'thresh_min', 'thresh_max',
			'updated_at', 'created_at', \
			'updated_by', 'created_by']
            

