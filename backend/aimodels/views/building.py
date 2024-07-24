from .aimodel import AiModelViewSet
from ..models.building import Building
from ..serializers.building import BuildingSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed
from django.utils import timezone
from .log import LogViewSet
from django.utils.translation import gettext_lazy as _
from django.db import transaction

# Building  list
# 物件一覧
class BuildingViewSet(viewsets.ModelViewSet):

    # 削除されていないもの
    # not deleted records
    queryset = Building.objects.filter(deleted_at__isnull=True).order_by('-created_at')
    serializer_class = BuildingSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _('building')

    def get_queryset(self):
        queryset = super(BuildingViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()
            queryset = queryset.filter(contract__id=self.request.user.contract.id)

        return queryset

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, created_at=timezone.now())
        LogViewSet.add_log(self.request, type=1, function=self.log_function_name, detail=self.request.data['name'])

    # 部分更新を有功にする
    # Enable partial update
    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    # 更新処理
    # Update data
    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user, updated_at=timezone.now())
        LogViewSet.add_log(self.request, type=2, function=self.log_function_name, detail=self.request.data['name'])

    def perform_destroy(self, instance):
        # 契約が異なる場合は、405エラー
        if instance.contract != self.request.user.contract:
            raise MethodNotAllowed()

        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        with transaction.atomic():
            instance.deleted_by = self.request.user
            instance.deleted_at = timezone.now()
            instance.save()
            LogViewSet.add_log(self.request, type=3, function=self.log_function_name, detail=instance.name)
            # 関連データを削除
            self.destroy_related_data(instance)

    def perform_destroy_from_admin(self, instance):
        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        with transaction.atomic():
            instance.deleted_by = self.request.user
            instance.deleted_at = timezone.now()
            instance.save()
            LogViewSet.add_log(self.request, type=3, function=self.log_function_name, detail=instance.name)
