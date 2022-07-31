from rest_framework import serializers
from ..models.classpair import ClassPair
from users.serializers import UserSerializer
from . aimodelclass import AiModelClasselSerializer

# ClassPair serializer
# クラスペア用シリアライザー
class ClassPairSerializer(serializers.HyperlinkedModelSerializer):

    main_class = AiModelClasselSerializer()
    set_class = AiModelClasselSerializer()
    created_by = UserSerializer()
    updated_by = UserSerializer()
    deleted_by = UserSerializer()
  
    class Meta:
        model = ClassPair
        fields = ['id', 'main_class', 'set_class', 'remarks', \
			'thresh_min', 'thresh_max',
			'updated_at', 'created_at', 'deleted_at', \
			'updated_by', 'created_by', 'deleted_by']
        extra_kwargs = {
            'deleted_at': {'write_only': True},
            'deleted_by': {'write_only': True},
        }

