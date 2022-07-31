from ..models.classpair  import ClassPair
from ..serializers.classpair import ClassPairSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound 

# class pairs list
# クラスペア一覧
class ClassPaisrViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows class pairs to be viewed or edited.
    登録日順にクラスペアを取得
    """

    # 削除されていないもの
    # not deleted records
    queryset = ClassPair.objects.filter(deleted_at__isnull=True).order_by('-created_at')   
    serializer_class = ClassPairSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):    
        queryset = super(ClassPaisrViewSet, self).get_queryset()

        # スーパーユーザーでない場合、ログインしているユーザーの契約に関するものだけを取得する
        # if not superuser, only retreive regarding login user's contract
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()

            # クエリーパラメーターに設定されたモデルIDを取得、設定されていない場合404エラー
            # retreive model_id by query parameter, if not 404 error will occur
            model_id = self.request.query_params.get('model_id')
            if not model_id:
                raise NotFound()

            queryset = queryset.filter(main_class__ai_model__id=model_id, main_class__ai_model__contract__id=self.request.user.contract.id)
        
        return queryset