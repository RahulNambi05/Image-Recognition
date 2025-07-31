import os, json, uuid, copy
from PIL import Image
from io import BytesIO
from ..models.prediction  import Prediction
from ..serializers.prediction import PredictionSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound, MethodNotAllowed
from django.utils import timezone
from .log import LogViewSet
from django.db.models import Q
from django.utils.translation import gettext_lazy as _
from django.db import transaction
from rest_framework import generics
from rest_framework.response import Response
from django.core.files.base import ContentFile
from rest_framework import pagination
from django.conf import settings

# 推論の一括取得用のページネーションクラス
class PredictionPagination(pagination.PageNumberPagination):
    page_size = settings.REST_FRAMEWORK["PAGE_SIZE"]
    page_size_query_param = 'page_size'
    max_page_size = 100

# Prediction list
# 推論一覧
class PredictionViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows predictions to be viewed or edited.
    実施順に推論情報を取得
    """

    # 削除されていないもの
    # not deleted records
    queryset = Prediction.objects.filter(deleted_at__isnull=True).order_by('-created_at').select_related('building')
    serializer_class = PredictionSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _('prediction')
    pagination_class = PredictionPagination

    def get_queryset(self):
        queryset = super(PredictionViewSet, self).get_queryset()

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
                if model_id:
                    queryset = queryset.filter(ai_model__id=model_id, ai_model__contract__id=self.request.user.contract.id)
                else:
                    queryset = queryset.filter(ai_model__contract__id=self.request.user.contract.id)
                building_id = self.request.query_params.get('building_id')
                if building_id:
                    queryset = queryset.filter(building__id=building_id)
        else:
            # スーパーユーザーの場合は、契約情報を無視する
            # if superuser, ignore contract
            model_id = self.request.query_params.get('model_id')
            if model_id:
                queryset = queryset.filter(ai_model__id=model_id)
            building_id = self.request.query_params.get('building_id')
            if building_id:
                queryset = queryset.filter(building__id=building_id)

        # 検索用クエリ
        search_string = self.request.query_params.get('search')
        if search_string:
            search_date_string = search_string.replace('/', '-')
            queryset = queryset.filter(Q(ai_model__name__icontains=search_string)| \
                                        Q(building__name__icontains=search_string)| \
                                        Q(file_name__icontains=search_string)| \
                                        Q(created_by__last_name__icontains=search_string)| \
                                        Q(created_by__first_name__icontains=search_string)| \
                                        Q(created_at__icontains=search_date_string))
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
        if instance.ai_model.contract != self.request.user.contract:
            raise MethodNotAllowed()

        # 論理削除、削除者、日付を設定しレコードを更新
        # soft delete by setting deleted_by and deleted_at
        instance.deleted_by = self.request.user
        instance.deleted_at = timezone.now()
        instance.save()
        detail = self.createLogDetailString({"ai_model_name":instance.ai_model.name,"file_name":instance.file_name, "created_at":instance.created_at})
        LogViewSet.add_log(self.request, type=3, function=self.log_function_name, detail=detail)

    def createLogDetailString(self, data):
        time = data['created_at'].strftime('%Y/%m/%d %H:%M:%S')
        return data['ai_model_name'] + ":" + time + " " + data['file_name']

    def delete_bulk(self, predictions):
        query = []
        log_detail = []
        for prediction in predictions:
            prediction.deleted_by = self.request.user
            prediction.deleted_at = timezone.now()
            # query for bulk request
            query.append(prediction)
            log_detail.append(self.createLogDetailString({"ai_model_name":prediction.ai_model.name,"file_name":prediction.file_name, "created_at":prediction.created_at}))
        with transaction.atomic():
            Prediction.objects.bulk_update(query, fields=['deleted_by', 'deleted_at'])
            LogViewSet.add_log_bulk(self.request, type=3, function=self.log_function_name,details=log_detail)

# Prediction view for bulk request
# 推論バルクリクエスト用ビュー
class PredictionListViewSet(generics.CreateAPIView, generics.UpdateAPIView):
    serializer_class = PredictionSerializer
    permission_classes = [permissions.IsAuthenticated]
    log_function_name = _("prediction")
    queryset = Prediction.objects.filter(deleted_at__isnull=True).order_by('-created_at')

    def get_serializer(self, *args, **kwargs):
        if isinstance(kwargs.get("data", {}), list):
            kwargs["many"] = True
        return super(PredictionListViewSet, self).get_serializer(*args, **kwargs)

    def get_queryset(self, ids=[]):
        queryset = super(PredictionListViewSet, self).get_queryset()
        if ids != []:
            queryset = queryset.filter(id__in=ids)
        return queryset

    def create(self, request, *args, **kwargs):
        data = request.data
        predictions = []
        for index in range(int(len(data)/2)):
            # レコード情報
            obj = json.loads(data.get(str(index)))
            # 画像データ
            image = data['image{}'.format(index)]

            #obj['prediction'] = []
            obj['image'] = image
            obj['thumbnail'] = self.make_thumbnail(obj)
            predictions.append(obj)

        serializer = self.get_serializer(data=predictions, many=True)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, created_at=timezone.now())

    def update(self, request, *args, **kwargs):
        # リクエストで受けた推論のIDを取得
        ids = [d['id'] for d in request.data]
        instances = self.get_queryset(ids=ids)
        serializer = self.get_serializer(
            instances, data=request.data, partial=True, many=True
        )
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user, updated_at=timezone.now())

    def make_thumbnail(self, data):
        """推論レコードのサムネイルデータを作成する
        data: thumbnail以外のデータを持つオブジェクト

        modelのbulk_createメソッド実行時はオーバーライドしたsaveメソッドが
        呼ばれないため、サムネイルを個別で作って登録する必要がある
        """

        # data['image]をそのまま使うとimageのバリデーションでエラーになるためコピーを使用する
        tmp = copy.deepcopy(data['image'])
        thumbnail_image = Image.open(tmp)
        thumbnail_image.thumbnail((400,400), Image.ANTIALIAS)

        thumb_name, thumb_extension = os.path.splitext(data['image'].name)
        thumb_extension = thumb_extension.lower()

        name = str(uuid.uuid4()).replace('-', '')
        thumb_filename = 'predictions/thumbnail/{0}{1}'.format(name, thumb_extension)

        if thumb_extension in ['.jpg', '.jpeg']:
            FTYPE = 'JPEG'
        elif thumb_extension == '.gif':
            FTYPE = 'GIF'
        elif thumb_extension == '.png':
            FTYPE = 'PNG'
        else:
            return ""    # Unrecognized file type

        # Save thumbnail to in-memory file as StringIO
        temp_thumb = BytesIO()
        thumbnail_image.save(temp_thumb, FTYPE)
        temp_thumb.seek(0)

        return ContentFile(temp_thumb.read(), thumb_filename)