from .models import User
from django.contrib.auth.models import Group
from rest_framework import serializers

# User serializer
# ユーザー用シリアライザー
class UserSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = User
        fields = ['url', 'name', 'email', 'groups']

# Group serializer
# グループ用シリアライザー
class GroupSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = Group
        fields = ['url', 'name']