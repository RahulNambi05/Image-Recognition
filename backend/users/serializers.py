from .models import User
from django.contrib.auth.models import Group
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

# User serializer
# ユーザー用シリアライザー
class UserSerializer(serializers.HyperlinkedModelSerializer):
    class Meta:
        model = User
        fields = ['url', 'name', 'email', 'groups', 'is_staff', 'is_superuser']

# Group serializer
# グループ用シリアライザー
class GroupSerializer(serializers.HyperlinkedModelSerializer):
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
