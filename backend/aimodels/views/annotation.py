from ..models.annotation  import Annotation
from ..serializers.annotation import AnnotationSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed
from django.utils import timezone
from .log import LogViewSet
from django.utils.translation import gettext_lazy as _
from rest_framework.response import Response
from rest_framework import status as http_status
from django.db import transaction

# Annotation list
# アノテーション一覧
class AnnotationViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows annotations to be viewed or edited.
    登録日順にアノテーション情報を取得
    """

    # 削除されていないもの
    # not deleted records
    queryset = Annotation.objects.filter(deleted_at__isnull=True)
    serializer_class = AnnotationSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _('annotation')

    def get_queryset(self):
        queryset = super(AnnotationViewSet, self).get_queryset()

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
        else:
            # スーパーユーザーの場合は、契約情報を無視する
            # if superuser, ignore contract
            model_id = self.request.query_params.get('model_id')
            if not model_id:
                raise NotFound()
            queryset = queryset.filter(ai_model__id=model_id)

        # change descending or ascending
        order = self.request.query_params.get('ordering')
        if order:
            queryset = queryset.order_by(order)

        # select only not uploaded
        only_no_uploaded = self.request.query_params.get('only_no_uploaded')
        if order:
            if only_no_uploaded == 'true':
                queryset = queryset.filter(rf_uploaded=False)

        return queryset

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, created_at=timezone.now())
        detail = self.createLogDetailString({"ai_model_name":serializer.instance.ai_model.name, "file_name":self.request.data["file_name"]})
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
        detail = self.createLogDetailString({"ai_model_name":serializer.instance.ai_model.name, "file_name":serializer.instance.file_name})
        LogViewSet.add_log(self.request, type=2, function=self.log_function_name, detail=detail)

    def destroy(self, request, *args, **kwargs):
        annotation_ids = kwargs['pk']
        if (annotation_ids):
            ids = annotation_ids.split(',')

        try:
            # get selected objects
            instance = Annotation.objects.filter(id__in=ids)
            delete_query = []
            log_detail = []
            for record in instance:
                record.deleted_by = self.request.user
                record.deleted_at = timezone.now()
                # query for bulk request
                delete_query.append(record)
                log_detail.append(self.createLogDetailString({"ai_model_name":record.ai_model.name, "file_name":record.file_name}))
            with transaction.atomic():
                Annotation.objects.bulk_update(delete_query, fields=['deleted_by', 'deleted_at'])
                LogViewSet.add_log_bulk(request, type=3, function=self.log_function_name,details=log_detail)
        except:
            return Response(data=_('failed to delete annotation data'), status=http_status.HTTP_500_INTERNAL_SERVER_ERROR)
        else:
            return Response(status=http_status.HTTP_200_OK)

    def perform_destroy(self, instance):
        # 契約が異なる場合は、405エラー
        if instance.ai_model.contract != self.request.user.contract:
            raise MethodNotAllowed()

        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        instance.deleted_by = self.request.user
        instance.deleted_at = timezone.now()
        instance.save()
        detail = self.createLogDetailString({"ai_model_name":instance.ai_model.name, "file_name":instance.file_name})
        LogViewSet.add_log(self.request, type=3, function=self.log_function_name, detail=detail)

    def createLogDetailString(self, data):
        return data['ai_model_name'] + ":"  + data['file_name']

    def delete_bulk(self, annotations):
        query = []
        log_detail = []
        for annotation in annotations:
            annotation.deleted_by = self.request.user
            annotation.deleted_at = timezone.now()
            # query for bulk request
            query.append(annotation)
            log_detail.append(self.createLogDetailString({"ai_model_name":annotation.ai_model.name, "file_name":annotation.file_name}))
        with transaction.atomic():
            Annotation.objects.bulk_update(query, fields=['deleted_by', 'deleted_at'])
            LogViewSet.add_log_bulk(self.request, type=3, function=self.log_function_name,details=log_detail)