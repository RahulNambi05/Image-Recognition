from ..models.log  import Log
from ..serializers.log import LogSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound 

# Log  list
# ログ一覧
class LogViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows logs to be viewed or edited.
    操作時間順にログ情報を取得
    """
    queryset = Log.objects.all().order_by('-date')
    serializer_class = LogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):    
        queryset = super(LogViewSet, self).get_queryset()

        # スーパーユーザーでない場合、404エラー
        # if not superuser, 404 error occur
        if not self.request.user.is_superuser:
            raise NotFound()
        
        return queryset