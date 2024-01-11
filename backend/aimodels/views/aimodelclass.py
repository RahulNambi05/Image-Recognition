from ..models.aimodelclass  import AiModelClass
from ..serializers.aimodelclass import AiModelClassSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed
from django.utils import timezone
from .log import LogViewSet
from django.utils.translation import gettext_lazy as _
from rest_framework import generics
from django.db import transaction
from .classpair import ClassPairsViewSet

# AI model class list
# AIモデルクラス一覧
class AiModelClassViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows AI model classes to be viewed or edited.
    名前順にモデルクラス情報を取得
    """

    # 削除されていないもの
    # not deleted records
    queryset = AiModelClass.objects.filter(deleted_at__isnull=True).order_by('name')
    serializer_class = AiModelClassSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _("model class")

    def get_queryset(self):
        queryset = super(AiModelClassViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()

            # PUT, DELETE
            if self.detail:
                queryset = queryset.filter(ai_model__contract__id=self.request.user.contract.id)
            else:
                # クエリーパラメーターに設定されたモデルIDを取得、設定されていない場合404エラー
                # retreive model_id by query parameter, if not 404 error will occur
                model_id = self.request.query_params.get('model_id')
                if not model_id:
                    raise NotFound()

                queryset = queryset.filter(ai_model__id=model_id, ai_model__contract__id=self.request.user.contract.id)

        return queryset

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, created_at=timezone.now())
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
        serializer.save(updated_by=self.request.user, updated_at=timezone.now())
        detail = self.createLogDetailString(self.request.data)
        LogViewSet.add_log(self.request, type=2, function=self.log_function_name, detail=detail)

    # 削除
    # Delete data
    def perform_destroy(self, instance):
        # 契約が異なる場合は、405エラー
        if instance.ai_model.contract != self.request.user.contract:
            raise MethodNotAllowed()

        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        with transaction.atomic():
            instance.deleted_by = self.request.user
            instance.deleted_at = timezone.now()
            instance.save()
            detail = self.createLogDetailString({"ai_model_name":instance.ai_model.name, "name":instance.name})
            LogViewSet.add_log(self.request, type=3, function=self.log_function_name, detail=detail)
            self.delete_class_pair([instance])

    def createLogDetailString(self, data):
        return data['ai_model_name'] + ":" + data['name']

    def delete_bulk(self, classes):
        query = []
        log_detail = []
        for modelClass in classes:
            modelClass.deleted_by = self.request.user
            modelClass.deleted_at = timezone.now()
            # query for bulk request
            query.append(modelClass)
            log_detail.append(self.createLogDetailString({"ai_model_name":modelClass.ai_model.name, "name":modelClass.name}))
        with transaction.atomic():
            AiModelClass.objects.bulk_update(query, fields=['deleted_by', 'deleted_at'])
            LogViewSet.add_log_bulk(self.request, type=3, function=self.log_function_name,details=log_detail)
            self.delete_class_pair(classes)

    def delete_class_pair(self, classes):
        classPairsViewSet = ClassPairsViewSet()
        classPairsViewSet.request = self.request
        classPairsViewSet.delete_bulk(classes)

# AI model class view for bulk request
# AIモデルクラスバルクリクエスト用ビュー
class AiModelClassListViewSet(generics.CreateAPIView):
    serializer_class = AiModelClassSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _("model class")

    def get_serializer(self, *args, **kwargs):
        if isinstance(kwargs.get("data", {}), list):
            kwargs["many"] = True
        return super(AiModelClassListViewSet, self).get_serializer(*args, **kwargs)

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, created_at=timezone.now())
        LogViewSet.add_log(self.request, type=1, function=self.log_function_name, detail=_("csv import"))
