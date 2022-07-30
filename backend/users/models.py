from django.db import models
from django.core.mail import send_mail
from django.contrib.auth.models import PermissionsMixin
from django.contrib.auth.base_user import AbstractBaseUser
from django.utils.translation import ugettext_lazy as _
from django.utils import timezone
from django.contrib.auth.models import AbstractUser, UserManager
import uuid as uuid_lib

# UserManager
# ユーザー管理クラス
class UserManager(UserManager):
    """User Manager"""
  
    #use_in_migrations = True
  
    def _create_user(self, email, password, **extra_fields):
        """Create and save a user with the given username, email, and
        password."""
        if not email:
            raise ValueError('The given email must be set')
        email = self.normalize_email(email)
  
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
  
    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', False)
        extra_fields.setdefault('is_superuser', False)
        return self._create_user(email, password, **extra_fields)
  
    def create_superuser(self, email, password, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
  
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
  
        return self._create_user(email, password, **extra_fields)


# Custom User Class
# カスタムユーザークラス
class CustomUser(AbstractUser):
    """Custom user"""
 
    # delete username
    # uernameカラムを削除
    username = None

    # id
    # uuidによるID
    id = models.UUIDField(default=uuid_lib.uuid4, primary_key=True, editable=False)
    
    # email
    # ユニークに設定
    email = models.EmailField(_('email address'), unique=True)

    # contract
    # 契約情報
    contract = models.ForeignKey(
        "aimodels.Contract",
        verbose_name=_('contract'),
        blank=True,
        null=True,
        related_name="contracted_users",
        on_delete=models.CASCADE)
  
    objects = UserManager()
  
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []
  
    class Meta:
        verbose_name = _('user')
        verbose_name_plural = _('users')

    def __str__(self):
         return f'{self.last_name} {self.first_name}'
