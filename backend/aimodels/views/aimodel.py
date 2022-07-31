from ..models.aimodel import AiModel
from ..serializers.aimodel import AiModelSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound 

# AI model list
# AIモデル一覧
class AiModelViewSet(viewsets.ModelViewSet):

    # 削除されていないもの
    # not deleted records
    queryset = AiModel.objects.filter(deleted_at__isnull=True).order_by('-created_at')    
    serializer_class = AiModelSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):    
        queryset = super(AiModelViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()

            queryset = queryset.filter(contract__id=self.request.user.contract.id)
        
        return queryset