from django.shortcuts import render
from django.contrib.auth.models import Group
from .models import CustomUser
from rest_framework import viewsets
from rest_framework import permissions
from .serializers import UserSerializer, GroupSerializer, CustomTokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.exceptions import NotFound
from django.db.models import Q
from aimodels.views.log import LogViewSet
from django.utils.translation import gettext_lazy as _
from django.db import transaction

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
    log_function_name = _('user')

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

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save()
        detail = self.createLogDetailString(self.request.data)
        LogViewSet.add_log(self.request, type=1, function=self.log_function_name, detail=detail)

    # 部分更新を有功にする
    # Enable partial update
    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    # 更新処理
    # Update data
    def perform_update(self, serializer):
        serializer.save()
        detail = self.createLogDetailString(self.request.data)
        LogViewSet.add_log(self.request, type=2, function=self.log_function_name, detail=detail)

    # 削除処理
    # Delete data
    def perform_destroy(self, instance):
        #instance.delete()
        instance.is_active = False
        instance.save()
        detail = self.createLogDetailString({"last_name":instance.last_name, "first_name":instance.first_name})
        LogViewSet.add_log(self.request, type=3, function=self.log_function_name, detail=detail)

    def createLogDetailString(self, data):
        return data["last_name"] + " " + data["first_name"]

    # 利用者状態の一括変更
    def update_active_status_bulk(self, users, status):
        query = []
        log_detail = []

        for user in users:
            user.is_active = status
            # query for bulk request
            query.append(user)
            log_detail.append(self.createLogDetailString({"last_name":user.last_name, "first_name":user.first_name}))
        with transaction.atomic():
            CustomUser.objects.bulk_update(query, fields=['is_active'])
            LogViewSet.add_log_bulk(self.request, type=2, function=self.log_function_name,details=log_detail)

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