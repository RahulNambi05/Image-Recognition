from django.contrib import admin
from .models.contract import Contract
from .models.aimodel import AiModel
from .models.aimodelclass import AiModelClass
from .models.aimodelfile import AiModelFile
from .models.favoriteaimodel import FavoriteAiModel
from .models.annotation import Annotation
from .models.classpair import ClassPair
from .models.prediction import Prediction
from .models.log import Log
from .models.building import Building
from django.utils.translation import gettext_lazy as _
from django.utils.html import format_html

# 契約
# Contract
class ContractAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'company_name', 'company_name_kana', \
         'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['company_name', 'company_name_kana']

    ordering = ('-created_at',)

# AIモデルインラインクラス
# AiModelClass
class AiModelClassInlineAdmin(admin.StackedInline):

    model=AiModelClass
    extra = 1

    # 削除されているクラスは非表示
    def get_queryset(self, request):
        return AiModelClass.objects.filter(deleted_at__isnull=True)

# AIモデル
# AiModel
class AiModelAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'name', 'contract', \
         'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['name', 'contract__company_name']

    inlines = [AiModelClassInlineAdmin]

    ordering = ('-created_at',)

# AIモデルクラス
# AiModelClass
class AiModelClassAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'preview', 'name', 'common_name', 'ai_model', 'thumbnail', \
         'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目

    search_fields = ['name', 'ai_model__name']

    def preview(self, obj):
        if obj.thumbnail:
            return format_html('<img src="{}" style="max-height: 80px"; />'.format(obj.thumbnail.url))

    preview.short_description=_('preview')
    preview.allow_tags = True

    ordering = ('-created_at',)

# AIモデルペアクラスクラス
# ClassPair
class ClassPairAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'main_class', 'set_class', \
         'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['main_class__name', 'set_class__name']

    ordering = ('-created_at',)

# お気に入りAIモデルクラス
# FavoriteAiModel
class FavoriteAiModelAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'is_favorite', 'ai_model', 'created_by', \
         'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['ai_model__name', 'created_by__name']

# AIモデルフアイルクラス
# AiModelFile
class AiModelFileAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'is_active', 'ai_model', 'sub_folder_name', 'file_name', 'weight_file', \
         'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['ai_model__name', 'file_name']

    ordering = ('-created_at',)

# アノテーションクラス
# Annotation
class AnnotationAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'ai_model', 'preview', 'file_name', 'image', 'thumbnail', \
         'created_at', 'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['ai_model__name', 'file_name']

    ordering = ('-created_at',)

    def preview(self, obj):
        return format_html('<img src="{}" style="max-height: 80px"; />'.format(obj.thumbnail.url))

    preview.short_description=_('preview')
    preview.allow_tags = True

# 推論
# Prediction
class PredictionAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('id', 'ai_model', 'building', 'preview', 'file_name', 'image', 'thumbnail', \
        'created_at', 'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['ai_model__name', 'file_name']

    ordering = ('-created_at',)

    def preview(self, obj):
        return format_html('<img src="{}" style="max-height: 80px"; />'.format(obj.thumbnail.url))

    preview.short_description=_('preview')
    preview.allow_tags = True


# ログクラス
# Log
class LogAdmin(admin.ModelAdmin):

    # list items
    # 一覧に表示する項目
    list_display = ('user_name', 'company_name', 'date', 'type')

    # search fields
    # 検索に利用する項目
    search_fields = ['user_name', 'company_name', 'date', 'type']

# 物件クラス
# Building
class BuildingAdmin(admin.ModelAdmin):
    # list items
    # 一覧に表示する項目
    list_display = ('id', 'contract', 'name', 'design_company', 'status', \
        'created_at', 'updated_by', 'updated_at', 'created_by', 'created_at', 'deleted_by', 'deleted_at')

    # search fields
    # 検索に利用する項目
    search_fields = ['contract', 'name', 'design_company']

admin.site.register(Contract, ContractAdmin)
admin.site.register(AiModel, AiModelAdmin)
admin.site.register(AiModelClass, AiModelClassAdmin)
admin.site.register(ClassPair, ClassPairAdmin)
admin.site.register(Annotation, AnnotationAdmin)
admin.site.register(Prediction, PredictionAdmin)
admin.site.register(AiModelFile, AiModelFileAdmin)
admin.site.register(FavoriteAiModel, FavoriteAiModelAdmin)
admin.site.register(Log, LogAdmin)
admin.site.register(Building, BuildingAdmin)
