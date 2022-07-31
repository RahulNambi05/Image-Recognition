from ..models.favoriteaimodel  import FavoriteAiModel
from ..serializers.favoriteaimodel import FavoriteAiModelSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound 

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