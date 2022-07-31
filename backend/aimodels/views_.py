from django.shortcuts import render
from rest_framework import viewsets
from rest_framework import permissions
from . serializers_ import *
from .models.contract import Contract
from .models.aimodel import AiModel
from .models.aimodelclass import AiModelClass
from .models.aimodelfile import AiModelFile
from .models.favoriteaimodel import FavoriteAiModel
from .models.annotation import Annotation
from .models.classpair import ClassPair
from .models.prediction import Prediction
from .models.log import Log






# class pairs list
# クラスペア一覧
class ClassPaisrViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows class pairs to be viewed or edited.
    登録日順にクラスペアを取得
    """
    queryset = ClassPair.objects.all().order_by('-created_at')
    serializer_class = ClassPairSerializer
    permission_classes = [permissions.IsAuthenticated]

# Annotation list
# アノテーション一覧
class AnnotationViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows annotations to be viewed or edited.
    登録日順にアノテーション情報を取得
    """
    queryset = Annotation.objects.all().order_by('-created_at')
    serializer_class = AnnotationSerializer
    permission_classes = [permissions.IsAuthenticated]

# Prediction list
# 推論一覧
class PredictionViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows predictions to be viewed or edited.
    実施順に推論情報を取得
    """
    queryset = Prediction.objects.all().order_by('-created_at')
    serializer_class = PredictionSerializer
    permission_classes = [permissions.IsAuthenticated]

# AI model file list
# AIモデルファイル一覧
class AiModelFileViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows AI model files to be viewed or edited.
    登録日順にAIモデルファイル情報を取得
    """
    queryset = AiModelFile.objects.all().order_by('-created_at')
    serializer_class = AiModelFileSerializer
    permission_classes = [permissions.IsAuthenticated]

# AI model file list
# AIモデルファイル一覧
class FavoriteAiModelViewSet(viewsets.ModelViewSet):
    """
    API endpoint that allows Favorite AI model to be viewed or edited.
    登録日順にAIモデルファイル情報を取得
    """
    queryset = FavoriteAiModel.objects.all().order_by('-created_at')
    serializer_class = FavoriteAiModelSerializer
    permission_classes = [permissions.IsAuthenticated]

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