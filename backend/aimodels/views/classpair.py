from django.conf import settings
from ..models.classpair  import ClassPair
from ..serializers.classpair import ClassPairSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed
from django.utils import timezone
from rest_framework import generics
from rest_framework import pagination
from django.db import transaction
from .log import LogViewSet
from django.db.models import Q
from django.utils.translation import gettext_lazy as _

# AIモデルクラスペアの一括取得用のページネーションクラス
class AiModelClassPairsPagination(pagination.PageNumberPagination):
    page_size = settings.REST_FRAMEWORK["PAGE_SIZE"]
    page_size_query_param = 'page_size'
    max_page_size = 10000

# class pairs list
# クラスペア一覧
class ClassPairsViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows class pairs to be viewed or edited.
    登録日順にクラスペアを取得
    """

    # 削除されていないもの
    # not deleted records
    queryset = ClassPair.objects.filter(deleted_at__isnull=True).order_by('main_class__name', 'set_class__name')
    serializer_class = ClassPairSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = AiModelClassPairsPagination

    def get_queryset(self):
        queryset = super(ClassPairsViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()

            # PUT, DELETE
            if self.detail:
                queryset = queryset.filter(main_class__ai_model__contract__id=self.request.user.contract.id)
            else:
                # クエリーパラメーターに設定されたモデルIDを取得、設定されていない場合404エラー
                # retreive model_id by query parameter, if not 404 error will occur
                model_id = self.request.query_params.get('model_id')
                if not model_id:
                    raise NotFound()

                queryset = queryset.filter(main_class__ai_model__id=model_id, main_class__ai_model__contract__id=self.request.user.contract.id)
        else:
            # スーパーユーザーの場合は、契約情報を無視する
            # if superuser, ignore contract
            model_id = self.request.query_params.get('model_id')
            if not model_id:
                raise NotFound()
            queryset = queryset.filter(main_class__ai_model__id=model_id)

        # 検索用クエリ
        search_string = self.request.query_params.get('search')
        if search_string:
            queryset = queryset.filter(Q(main_class__name__icontains=search_string)| \
                                        Q(set_class__name__icontains=search_string))

        return queryset

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, created_at=timezone.now())

    # 部分更新を有功にする
    # Enable partial update
    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)

    # 更新処理
    # Update data
    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user, updated_at=timezone.now())

    def perform_destroy(self, instance):
        # 契約が異なる場合は、405エラー
        if instance.main_class.ai_model.contract != self.request.user.contract:
            raise MethodNotAllowed()

        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        instance.deleted_by = self.request.user
        instance.deleted_at = timezone.now()
        instance.save()

    def delete_bulk(self, classes):
        query = []
        for modelClass in classes:
            classPairMains = list(modelClass.main_classes.all())
            classPairSets = list(modelClass.set_classes.all())
            for classPairMain in classPairMains:
                classPairMain.deleted_by = self.request.user
                classPairMain.deleted_at = timezone.now()
                # query for bulk request
                query.append(classPairMain)
            for classPairSet in classPairSets:
                classPairSet.deleted_by = self.request.user
                classPairSet.deleted_at = timezone.now()
                # query for bulk request
                query.append(classPairSet)
        with transaction.atomic():
            ClassPair.objects.bulk_update(query, fields=['deleted_by', 'deleted_at'])


# AI model class pair view for bulk request
# AIモデルクラスバルクリクエスト用ビュー
class AiModelClassPairListViewSet(generics.CreateAPIView):
    serializer_class = ClassPairSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _("model classpair")
    
    def get_serializer(self, *args, **kwargs):
        if isinstance(kwargs.get("data", {}), list):
            kwargs["many"] = True
        return super(AiModelClassPairListViewSet, self).get_serializer(*args, **kwargs)

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, created_at=timezone.now())
        LogViewSet.add_log(self.request, type=1, function=self.log_function_name, detail=_("csv import"))

