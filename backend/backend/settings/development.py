from pathlib import Path
from datetime import timedelta
from .base import *
import os

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = True

# Media settings
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'format1': {
            'format': '%(asctime)s [%(levelname)s] %(process)d %(thread)d '
                      '%(pathname)s:%(lineno)d %(message)s'
        },
    },
    'handlers': {
        'file': {
            'level': 'DEBUG',
            'class': 'logging.handlers.TimedRotatingFileHandler',
            'when': 'D',
            'interval': 1, # 1日毎
            'backupCount': 7, # 7日分
            'filename': os.path.join(str(os.getenv('LOG_DIR')), 'app.log'),
            'formatter': 'format1',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['file'],
            'level': 'INFO',
            'propagate': False,
        },
        'myapp': {
            'handlers': ['file'],
            'level': 'DEBUG',
            'propagate': False,
        },
    }
}