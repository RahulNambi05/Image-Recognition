import requests
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from ..models.aimodel import AiModel

# 推論実行用ビュー
# excecute prediction view
class PredictView(APIView):
    
    permission_classes = [permissions.IsAuthenticated]

    # 推論を実行する
    def post(self, request, *args, **kwargs):

        # モデルファイル読み込み
        # 推論実行
        # 推論結果のJson生成

        return Response("hello")