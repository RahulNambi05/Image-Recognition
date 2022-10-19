from ..models.aimodel import AiModel
from ..serializers.aimodel import AiModelSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed
from django.utils import timezone
from .log import LogViewSet
from django.utils.translation import gettext_lazy as _
from .annotation import AnnotationViewSet
from .aimodelclass import AiModelClassViewSet
from .aimodelfile import AiModelFileViewSet
from .favoriteaimodel import FavoriteAiModelViewSet
from .prediction import PredictionViewSet
from django.db import transaction

# AI model list
# AIモデル一覧
class AiModelViewSet(viewsets.ModelViewSet):

    # 削除されていないもの
    # not deleted records
    queryset = AiModel.objects.filter(deleted_at__isnull=True).order_by('-created_at')
    serializer_class = AiModelSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _('ai model')

    def get_queryset(self):
        queryset = super(AiModelViewSet, self).get_queryset()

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
            # 関連データを削除
            self.destroy_related_data(instance)

    def destroy_related_data(self,  instance):
        # AIモデル削除時に関連する情報を削除する
        # when deleted ai model, delete records related to it
        # annotation
        annotations = list(instance.annotations.all())
        annotationViewSet = AnnotationViewSet()
        annotationViewSet.request = self.request
        annotationViewSet.delete_bulk(annotations)
        # model class
        modelClasses = list(instance.classes.all())
        aiModelClassViewSet = AiModelClassViewSet()
        aiModelClassViewSet.request = self.request
        aiModelClassViewSet.delete_bulk(modelClasses)
        # model file
        modelFiles = list(instance.model_files.all())
        modelFileiewSet = AiModelFileViewSet()
        modelFileiewSet.request = self.request
        modelFileiewSet.delete_bulk(modelFiles)
        # favorite
        favorites = list(instance.favorites.all())
        favoriteAiModelViewSet = FavoriteAiModelViewSet()
        favoriteAiModelViewSet.request = self.request
        favoriteAiModelViewSet.delete_bulk(favorites)
        # prediction
        predictions = list(instance.predictions.all())
        predictionViewSet = PredictionViewSet()
        predictionViewSet.request = self.request
        predictionViewSet.delete_bulk(predictions)