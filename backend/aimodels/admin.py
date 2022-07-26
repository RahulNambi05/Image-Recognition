from django.contrib import admin
from .models import *

admin.site.register(Contract)
admin.site.register(AiModel)
admin.site.register(AiModelClass)
admin.site.register(ClassPair)
admin.site.register(Annotation)
admin.site.register(Prediction)
admin.site.register(AiModelFile)
admin.site.register(Log)
