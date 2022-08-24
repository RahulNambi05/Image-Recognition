from ..models.contract import Contract
from ..serializers.contract import ContractSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed, PermissionDenied
from django.utils import timezone
from django.db.models import Q

# Contract list
# 契約一覧
class ContractViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows contracts to be viewed or edited.
    登録日順に契約情報を取得
    """

    # 削除されていないかつ、有効なレコードのみ取得
    # receive not deleted and active record
    queryset = Contract.objects.filter(deleted_at__isnull=True, is_active=True).order_by('-created_at')
    serializer_class = ContractSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = super(ContractViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()

            queryset = queryset.filter(id=self.request.user.contract.id)
        search_string = self.request.query_params.get('search')
        if search_string:
            queryset = queryset.filter(Q(company_name__icontains=search_string)| \
                                        Q(company_name_kana__icontains=search_string)| \
                                        Q(ai_model_max__icontains=search_string)| \
                                        Q(user_max__icontains=search_string)| \
                                        Q(created_at__icontains=search_string))
        return queryset

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        # スーパーユーザーでない場合は、403エラー
        # if not super user, 403 error
        if not self.request.user.is_superuser:
            raise PermissionDenied()

        serializer.save(created_by=self.request.user, created_at=timezone.now())

    # 部分更新を有功にする
    # Enable partial update
    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    # 更新処理
    # Update data
    def perform_update(self, serializer):
        # スーパーユーザーでない場合は、403エラー
        # if not super user, 403 error
        if not self.request.user.is_superuser:
            raise PermissionDenied()

        serializer.save(updated_by=self.request.user, updated_at=timezone.now())

    def perform_destroy(self, instance):
        # 契約が異なる場合は、405エラー
        if not self.request.user.is_superuser:
            raise MethodNotAllowed()

        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        instance.deleted_by = self.request.user
        instance.deleted_at = timezone.now()
        instance.save()