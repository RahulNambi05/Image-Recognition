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
from users.views import UserViewSet, GroupViewSet, CustomTokenObtainPairView
from aimodels.views_ import *
from aimodels.views.aimodel import AiModelViewSet
from aimodels.views.contract import ContractViewSet
from aimodels.views.aimodelclass import AiModelClassViewSet

router = routers.DefaultRouter()
router.register('users', UserViewSet)
router.register('groups', GroupViewSet)
router.register('contracts', ContractViewSet)
router.register('aimodels', AiModelViewSet)
router.register('aimodelclasses', AiModelClassViewSet)
router.register('classpairs', ClassPaisrViewSet)
router.register('annotations', AnnotationViewSet)
router.register('predictions', PredictionViewSet)
router.register('aimodelfiles', AiModelFileViewSet)
router.register('logs', LogViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
    path('admin/', admin.site.urls),

    # トークン生成時にuser_idをレスポンスに含める
    # custom token obtain to add user id
    path('api/auth/jwt/create', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),

    # https://djoser.readthedocs.io/en/latest/getting_started.html
    path('api/auth/', include('djoser.urls')),
    path('api/auth/', include('djoser.urls.jwt')),
]
