"""backend URL Configuration

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/3.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from django.views.generic import TemplateView
from users.views import UserViewSet, GroupViewSet, CustomTokenObtainPairView
from aimodels.views import *
from aimodels.views.roboflow import RoboflowAnnotationView
from aimodels.views.aimodelclass import AiModelClassListViewSet
from aimodels.views.classpair import AiModelClassPairListViewSet
from aimodels.views.building import BuildingViewSet
from aimodels.views.prediction import PredictionListViewSet
from django.conf import settings
from django.conf.urls.static import static

from django.contrib import admin
admin.site.site_header = 'AI HIROI 管理ページ'

router = routers.DefaultRouter()
router.register('users', UserViewSet)
router.register('groups', GroupViewSet)
router.register('contracts', ContractViewSet)
router.register('aimodels', AiModelViewSet)
router.register('aimodelclasses', AiModelClassViewSet)
router.register('classpairs', ClassPairsViewSet)
router.register('annotations', AnnotationViewSet)
router.register('predictions', PredictionViewSet)
router.register('aimodelfiles', AiModelFileViewSet)
router.register('favoriteaimodels', FavoriteAiModelViewSet)
router.register('logs', LogViewSet)
router.register('buildings', BuildingViewSet)

urlpatterns = [
    path('', TemplateView.as_view(template_name='index.html')),
    path('api/', include(router.urls)),
    path('api/predict', PredictView.as_view()),
    path('admin/', admin.site.urls),

    # トークン生成時にuser_idをレスポンスに含める
    # custom token obtain to add user id
    path('api/auth/jwt/create', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),

    # https://djoser.readthedocs.io/en/latest/getting_started.html
    path('api/auth/', include('djoser.urls')),
    path('api/auth/', include('djoser.urls.jwt')),

    # Roboflow アノテーションデータアップロード
    path('api/roboflow/annotation/', RoboflowAnnotationView.as_view()),
    # AIモデルクラスインポート
    path('api/aimodelclasses/bulk', AiModelClassListViewSet.as_view()),
    # AIモデルクラスペアインポート
    path('api/aimodelclasspairs/bulk', AiModelClassPairListViewSet.as_view()),
    # 推論一括処理
    path('api/predictions/bulk', PredictionListViewSet.as_view())
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)