from ..models.log  import Log
from ..serializers.log import LogSerializer
from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound
from django.db.models import Q
from django.utils import timezone
from rest_framework.response import Response
from rest_framework import status as http_status
from django.utils.translation import gettext_lazy as _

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

        search_string = self.request.query_params.get('search')
        if search_string:
            search_date_string = search_string.replace("/", "-")
            queryset = queryset.filter(Q(date__icontains=search_date_string)| \
                                        Q(company_name__icontains=search_string)| \
                                        Q(user_name__icontains=search_string)| \
                                        Q(type__icontains=search_string)| \
                                        Q(function__icontains=search_string)| \
                                        Q(detail__icontains=search_string))

        return queryset

    def destroy(self, request, *args, **kwargs):
        log_ids = kwargs['pk']
        if (log_ids):
            ids = log_ids.split(',')

        try:
            # get selected objects
            instance = Log.objects.filter(id__in=ids)
            instance.delete()
        except:
            return Response(data=_('failed to delete log data'), status=http_status.HTTP_500_INTERNAL_SERVER_ERROR)
        else:
            return Response(status=http_status.HTTP_200_OK)

    def add_log(request, type, function, detail):
        company_name = ""
        if(request.user.contract):
            company_name = request.user.contract.company_name
        else:
            company_name = _('systems nakashima')
        name = request.user.last_name + ' ' + request.user.first_name
        log = Log(date=timezone.now(), user_name=name, company_name=company_name, type=type, function=function, detail=detail)
        log.save()

    def add_log_bulk(request, type, function, details):
        company_name = ""
        if(request.user.contract):
            company_name = request.user.contract.company_name
        else:
            company_name = _('systems nakashima')
        name = request.user.last_name + ' ' + request.user.first_name
        add_query = []
        for detail in details:
            log = Log(date=timezone.now(), user_name=name, company_name=company_name, type=type, function=function, detail=detail)
            add_query.append(log)
        Log.objects.bulk_create(add_query)