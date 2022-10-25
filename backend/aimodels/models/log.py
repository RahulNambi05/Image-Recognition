import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _

# T900. 操作ログ
class    Log(models.Model):

    class Meta():
        db_table = 'logs'
        verbose_name = _('Log')
        verbose_name_plural = _('Logs')

    def __str__(self):
        return f'{self.company_name}  {self.user_name}  {str(self.type)}'

    # 操作日時
    date = models.DateTimeField(
        verbose_name=_('date'),
    )

    # 組織名
    company_name = models.CharField(
        verbose_name=_('company name'),
        max_length=256,
    )

    # 利用者名
    user_name = models.CharField(
        verbose_name=_('user name'),
        max_length=256,
    )

    # 区分
    type = models.SmallIntegerField(
        verbose_name=_('type'),
    )

    # 機能
    function = models.CharField(
        verbose_name=_('function'),
        max_length=32,
    )

    # 詳細
    detail = models.CharField(
        verbose_name=_('detail'),
        max_length=512,
        null=True,
        blank=True,
        default=None,
    )