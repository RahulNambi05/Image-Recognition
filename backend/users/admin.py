from . models import User
from django.contrib import admin
from django.utils.translation import ugettext_lazy as _

# ユーザー
class UserAdmin(admin.ModelAdmin):

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        (_('Personal info'), {'fields': ('name',)}),
        (_('Permissions'), {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        (_('Important dates'), {'fields': ('last_login', 'date_joined')}),
    )

    # list items
    # 一覧に表示する項目
    list_display = ('email', 'name', 'id')

    # search fields
    # 検索に利用する項目
    search_fields = ['name', 'email']

admin.site.register(User, UserAdmin)