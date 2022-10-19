from ..models.favoriteaimodel  import FavoriteAiModel
from ..serializers.favoriteaimodel import FavoriteAiModelSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed
from django.utils import timezone
from django.db import transaction

# Favorite AI model list
# お気に入りAIモデル一覧
class FavoriteAiModelViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Favorite AI model to be viewed or edited.
    登録日順にお気に入りのAIモデル情報を取得
    """

    # 削除されていないもの
    # not deleted records
    queryset = FavoriteAiModel.objects.filter(deleted_at__isnull=True).order_by('-created_at')
    serializer_class = FavoriteAiModelSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = super(FavoriteAiModelViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()

            queryset = queryset.filter(created_by=self.request.user)

        return queryset

    # 新規追加
    # Create New data
    def perform_create(self, serializer):
        serializer.save(is_favorite=True, created_by=self.request.user, created_at=timezone.now())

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
        if instance.ai_model.contract != self.request.user.contract:
            raise MethodNotAllowed()

        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        instance.deleted_by = self.request.user
        instance.deleted_at = timezone.now()
        instance.save()

    def delete_bulk(self, favorites):
        query = []
        for favorite in favorites:
            favorite.deleted_by = self.request.user
            favorite.deleted_at = timezone.now()
            # query for bulk request
            query.append(favorite)
        with transaction.atomic():
            FavoriteAiModel.objects.bulk_update(query, fields=['deleted_by', 'deleted_at'])
