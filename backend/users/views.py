from django.shortcuts import render
from django.contrib.auth.models import Group
from .models import CustomUser
from rest_framework import viewsets
from rest_framework import permissions
from .serializers import UserSerializer, GroupSerializer, CustomTokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.exceptions import NotFound
from django.db.models import Q

# User list
# ユーザー一覧
class UserViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows users to be viewed or edited.
    登録開始順にユーザー情報を取得
    """
    queryset = CustomUser.objects.filter(is_active=True).order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = super(UserViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()

            queryset = queryset.filter(contract__id=self.request.user.contract.id)
        else:
            contract_id = self.request.query_params.get('contract_id')
            if contract_id:
                queryset = queryset.filter(contract__id=contract_id)

        search_string = self.request.query_params.get('search')
        if search_string:
            queryset = queryset.filter(Q(contract__company_name__icontains=search_string)| \
                                        Q(last_name__icontains=search_string)| \
                                        Q(first_name__icontains=search_string)| \
                                        Q(email__icontains=search_string))

        return queryset

    # 部分更新を有功にする
    # Enable partial update
    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

# Group list
# グループ一覧
class GroupViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows groups to be viewed or edited.
    グループ情報を取得
    """
    queryset = Group.objects.all()
    serializer_class = GroupSerializer
    permission_classes = [permissions.IsAuthenticated]



# Obtain token
# トークン取得
class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer