from django.apps import AppConfig
from django.db.models.signals import post_migrate

class AimodelsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'aimodels'

    def ready(self):
        from .models.building import create_initial_building
        post_migrate.connect(create_initial_building, sender=self)