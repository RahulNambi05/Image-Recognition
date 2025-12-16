# Backend Training Course (Django REST Framework)

## Introduction

This training course covers Django REST Framework development for the AI Prediction project. By the end of this course, you will understand how to build REST APIs using Django.

---

## Module 1: Environment Setup

### 1.1 Prerequisites
- Python 3.8+
- MySQL 8.0+
- Git

### 1.2 Setup Options

There are two ways to set up the development environment:
1. **Docker Compose (Recommended)** - Easiest setup, includes all services
2. **Local Setup** - Traditional setup with virtual environment

---

### 1.3 Docker Compose Setup (Recommended)

Docker Compose provides a complete development environment with MySQL, backend, and frontend services.

#### Prerequisites
- Docker Desktop installed and running
- Git

#### Starting the Services

```bash
# Clone the repository
git clone <repository-url>
cd ai_prediction

# Start all services (MySQL, Backend, Frontend)
docker compose up -d

# View logs
docker compose logs -f backend

# Services will be available at:
# - Backend API: http://localhost:8000
# - Frontend: http://localhost:8080
# - MySQL: localhost:3306
```

#### Initial Django Setup (First Time Only)

After starting the containers for the first time, run these commands to set up the Django application:

```bash
# Create a superuser (admin account)
docker compose exec backend python manage.py createsuperuser
# Enter email and password when prompted

# (Optional) Create initial data or load fixtures
docker compose exec backend python manage.py loaddata <fixture_file>
```

#### Useful Docker Commands

```bash
# Stop all services
docker compose down

# Rebuild after code changes to Dockerfile or requirements.txt
docker compose build backend
docker compose up -d

# Run Django management commands
docker compose exec backend python manage.py <command>

# Examples:
docker compose exec backend python manage.py migrate          # Apply migrations
docker compose exec backend python manage.py makemigrations   # Create migrations
docker compose exec backend python manage.py shell            # Django shell
docker compose exec backend python manage.py test             # Run tests
docker compose exec backend python manage.py dbshell          # Database shell

# Access container shell
docker compose exec backend bash

# View database
docker compose exec db mysql -u root -p1qaz2wsx ai_prediction

# Reset database (WARNING: deletes all data)
docker compose down -v
docker compose up -d
```

#### Debugging with VS Code

The Docker setup includes debugpy on port 5678. To attach VS Code debugger:

1. Add this configuration to `.vscode/launch.json`:
```json
{
  "name": "Python: Remote Attach",
  "type": "debugpy",
  "request": "attach",
  "connect": {
    "host": "localhost",
    "port": 5678
  },
  "pathMappings": [
    {
      "localRoot": "${workspaceFolder}/backend",
      "remoteRoot": "/app"
    }
  ]
}
```

2. Start debugging in VS Code (F5)

---

### 1.4 Local Setup (Alternative)

Use this method if you prefer not to use Docker.

```bash
# Clone the repository
git clone <repository-url>
cd ai_prediction

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # Mac/Linux
# venv\Scripts\activate   # Windows

# Install dependencies
cd backend
pip install -r requirements.txt

# Setup environment variables
cp .env.example .env
# Edit .env with your database credentials
```

### 1.5 Local Database Setup

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE ai_prediction CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Run migrations
python3 manage.py migrate

# Create superuser
python3 manage.py createsuperuser
```

### 1.6 Running the Development Server (Local)

```bash
python3 manage.py runserver
# Server runs at http://localhost:8000
```

---

## Module 2: Django Project Structure

### 2.1 Project Layout

```
backend/
├── backend/                 # Project settings
│   ├── settings/
│   │   ├── base.py         # Base settings
│   │   ├── development.py  # Development settings
│   │   └── production.py   # Production settings
│   ├── urls.py             # URL routing
│   └── wsgi.py             # WSGI config
├── users/                   # Users app
│   ├── models.py           # CustomUser model
│   ├── serializers.py      # User serializers
│   └── views.py            # User views
├── aimodels/               # Main app
│   ├── models/             # Database models
│   ├── serializers/        # API serializers
│   ├── views/              # API views
│   └── admin.py            # Admin configuration
└── manage.py               # Django CLI
```

### 2.2 Key Configuration Files

**settings/base.py** - Core Django settings:
- `INSTALLED_APPS` - Registered apps
- `REST_FRAMEWORK` - DRF configuration
- `DATABASES` - Database connection
- `AUTH_USER_MODEL` - Custom user model

---

## Module 3: Django Models (ORM)

### 3.1 Understanding Models

Models define database tables. Each model class maps to a database table.

### 3.2 Example: AiModel

```python
# backend/aimodels/models/aimodel.py

import uuid
from django.db import models
from users.models import CustomUser
from .contract import Contract

class AiModel(models.Model):

    class Meta:
        db_table = 'ai_models'          # Database table name
        verbose_name = 'AI model'

    # Primary key using UUID
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    # Foreign key relationship
    contract = models.ForeignKey(
        to=Contract,
        related_name="ai_models",        # Reverse relation name
        on_delete=models.CASCADE,        # Delete behavior
    )

    # String field
    name = models.CharField(
        max_length=256,
    )

    # Text field (longer content)
    overview = models.TextField(
        max_length=1024,
        null=True,
        blank=True,
    )

    # Boolean field
    image_tiling = models.BooleanField(
        default=False,
    )

    # Integer field
    tile_width = models.PositiveSmallIntegerField(
        default=0,
    )

    # Float field
    tile_overlap_ratio = models.FloatField(
        default=0.15,
    )

    # Datetime fields (auto-managed)
    created_at = models.DateTimeField(auto_now_add=True)  # Set on create
    updated_at = models.DateTimeField(auto_now=True)       # Updated on save
    deleted_at = models.DateTimeField(null=True)           # Soft delete

    # User tracking
    created_by = models.ForeignKey(
        to=CustomUser,
        null=True,
        related_name="created_aimodels",
        on_delete=models.SET_NULL,       # Set NULL when user deleted
    )
```

### 3.3 Field Types Reference

| Field Type | Description | Example |
|------------|-------------|---------|
| `CharField` | Short text | `max_length=256` |
| `TextField` | Long text | `max_length=1024` |
| `IntegerField` | Integer | `default=0` |
| `FloatField` | Decimal number | `default=0.15` |
| `BooleanField` | True/False | `default=False` |
| `DateTimeField` | Date and time | `auto_now_add=True` |
| `UUIDField` | UUID | `default=uuid.uuid4` |
| `ForeignKey` | One-to-many relationship | `on_delete=models.CASCADE` |

### 3.4 Migrations

```bash
# Create migrations after model changes
python3 manage.py makemigrations

# Apply migrations to database
python3 manage.py migrate

# Show migration status
python3 manage.py showmigrations
```

### 3.5 Exercise 1: Create a Model

Create a new model called `Tag` with these fields:
- `id` (UUID, primary key)
- `name` (CharField, max 64 characters)
- `color` (CharField, max 7 characters for hex color)
- `created_at` (DateTimeField, auto-set on create)

---

## Module 4: Custom User Model

### 4.1 Understanding Custom Users

This project uses email instead of username for authentication.

```python
# backend/users/models.py

from django.contrib.auth.models import AbstractUser, UserManager
import uuid

class UserManager(UserManager):
    """Custom User Manager using email"""

    def _create_user(self, email, password, **extra_fields):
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
        return self._create_user(email, password, **extra_fields)


class CustomUser(AbstractUser):
    """Custom User using email as username"""

    username = None  # Remove username field

    id = models.UUIDField(default=uuid.uuid4, primary_key=True)
    email = models.EmailField('email address', unique=True)

    # Link to contract
    contract = models.ForeignKey(
        "aimodels.Contract",
        null=True,
        related_name="users",
        on_delete=models.CASCADE
    )

    objects = UserManager()

    USERNAME_FIELD = 'email'  # Use email for login
    REQUIRED_FIELDS = []      # No required fields besides email/password
```

---

## Module 5: Serializers

### 5.1 What are Serializers?

Serializers convert complex data types (like Django models) to JSON and vice versa.

### 5.2 Basic Serializer

```python
# backend/aimodels/serializers/aimodel.py

from rest_framework import serializers
from ..models.aimodel import AiModel

class AiModelSerializer(serializers.ModelSerializer):

    class Meta:
        model = AiModel
        fields = [
            'id', 'contract', 'name', 'overview',
            'image_tiling', 'tile_width', 'tile_height',
            'created_at', 'updated_at', 'created_by'
        ]
```

### 5.3 Custom Serializer Output

Add computed fields to serializer output:

```python
class AiModelSerializer(serializers.ModelSerializer):

    class Meta:
        model = AiModel
        fields = ['id', 'contract', 'name', 'overview',
                  'created_at', 'created_by']

    def to_representation(self, instance):
        """Customize the output representation"""
        ret = super().to_representation(instance)

        # Add nested classes
        ret['classes'] = AiModelClassSerializer(
            instance=instance.classes.filter(deleted_at__isnull=True),
            many=True
        ).data

        # Add computed field
        ret['created_by_name'] = ""
        if instance.created_by:
            ret['created_by_name'] = f"{instance.created_by.last_name} {instance.created_by.first_name}"

        return ret
```

### 5.4 Serializer Validation

```python
class AiModelSerializer(serializers.ModelSerializer):

    def validate_name(self, value):
        """Validate the name field"""
        if len(value) < 3:
            raise serializers.ValidationError("Name must be at least 3 characters")
        return value

    def validate(self, data):
        """Cross-field validation"""
        if data.get('image_tiling') and data.get('tile_width', 0) == 0:
            raise serializers.ValidationError(
                "tile_width is required when image_tiling is enabled"
            )
        return data
```

### 5.5 Exercise 2: Create a Serializer

Create a serializer for the `Tag` model from Exercise 1.

---

## Module 6: Views (ViewSets)

### 6.1 What are ViewSets?

ViewSets combine the logic for handling list, create, retrieve, update, and delete operations.

### 6.2 Basic ModelViewSet

```python
# backend/aimodels/views/aimodel.py

from rest_framework import permissions, viewsets
from rest_framework.exceptions import NotFound
from django.utils import timezone
from ..models.aimodel import AiModel
from ..serializers.aimodel import AiModelSerializer

class AiModelViewSet(viewsets.ModelViewSet):

    # Base queryset - exclude soft-deleted records
    queryset = AiModel.objects.filter(deleted_at__isnull=True).order_by('-created_at')

    # Serializer class
    serializer_class = AiModelSerializer

    # Require authentication
    permission_classes = [permissions.IsAuthenticated]
```

### 6.3 Filtering Queryset

```python
class AiModelViewSet(viewsets.ModelViewSet):

    def get_queryset(self):
        """Filter queryset based on user"""
        queryset = super().get_queryset()

        # Non-superusers only see their contract's data
        if not self.request.user.is_superuser:
            if not self.request.user.contract:
                raise NotFound()
            queryset = queryset.filter(contract__id=self.request.user.contract.id)

        return queryset
```

### 6.4 Custom Create/Update/Delete

```python
class AiModelViewSet(viewsets.ModelViewSet):

    def perform_create(self, serializer):
        """Custom create - set created_by"""
        serializer.save(
            created_by=self.request.user,
            created_at=timezone.now()
        )

    def perform_update(self, serializer):
        """Custom update - set updated_by"""
        serializer.save(
            updated_by=self.request.user,
            updated_at=timezone.now()
        )

    def perform_destroy(self, instance):
        """Soft delete instead of hard delete"""
        instance.deleted_by = self.request.user
        instance.deleted_at = timezone.now()
        instance.save()
```

### 6.5 API Methods Reference

| HTTP Method | ViewSet Action | URL Pattern | Description |
|-------------|---------------|-------------|-------------|
| GET | `list()` | `/api/aimodels/` | Get all items |
| POST | `create()` | `/api/aimodels/` | Create new item |
| GET | `retrieve()` | `/api/aimodels/{id}/` | Get single item |
| PUT/PATCH | `update()` | `/api/aimodels/{id}/` | Update item |
| DELETE | `destroy()` | `/api/aimodels/{id}/` | Delete item |

---

## Module 7: URL Routing

### 7.1 Router Configuration

```python
# backend/backend/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from aimodels.views.aimodel import AiModelViewSet
from aimodels.views.contract import ContractViewSet
from users.views import CustomUserViewSet

# Create router
router = DefaultRouter()

# Register viewsets
router.register(r'aimodels', AiModelViewSet)
router.register(r'contracts', ContractViewSet)
router.register(r'users', CustomUserViewSet)

urlpatterns = [
    # API routes
    path('api/', include(router.urls)),

    # Authentication (djoser)
    path('api/auth/', include('djoser.urls')),
    path('api/auth/', include('djoser.urls.jwt')),

    # Custom endpoints
    path('api/predict', PredictView.as_view()),
]
```

### 7.2 Generated URLs

The router automatically creates these URLs:
- `GET /api/aimodels/` - List all AI models
- `POST /api/aimodels/` - Create AI model
- `GET /api/aimodels/{id}/` - Get AI model
- `PUT /api/aimodels/{id}/` - Update AI model
- `DELETE /api/aimodels/{id}/` - Delete AI model

---

## Module 8: Authentication

### 8.1 JWT Authentication

This project uses JWT (JSON Web Tokens) for authentication.

```python
# settings/base.py

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
}

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
}
```

### 8.2 Authentication Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/jwt/create/` | POST | Login (get tokens) |
| `/api/auth/jwt/refresh/` | POST | Refresh access token |
| `/api/auth/users/me/` | GET | Get current user |

### 8.3 Example: Login Request

```bash
# Login
curl -X POST http://localhost:8000/api/auth/jwt/create/ \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'

# Response
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### 8.4 Example: Authenticated Request

```bash
curl -X GET http://localhost:8000/api/aimodels/ \
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
```

---

## Module 9: Database Relationships

### 9.1 Project Data Model

```
Contract (契約)
├── CustomUser (ユーザー)
└── AiModel (AIモデル)
    ├── AiModelClass (クラス)
    ├── AiModelFile (モデルファイル)
    ├── Annotation (アノテーション)
    └── Prediction (推論結果)

Building (物件)
└── Prediction (推論結果)
```

### 9.2 ForeignKey (One-to-Many)

```python
# AiModel belongs to Contract (many-to-one)
class AiModel(models.Model):
    contract = models.ForeignKey(
        Contract,
        related_name="ai_models",  # contract.ai_models.all()
        on_delete=models.CASCADE
    )

# Usage
contract = Contract.objects.get(id='...')
ai_models = contract.ai_models.all()  # Get all AI models
```

### 9.3 Querying Related Data

```python
# Filter by related field
AiModel.objects.filter(contract__id='abc123')

# Prefetch related (performance optimization)
AiModel.objects.prefetch_related('classes', 'model_files')

# Select related (for ForeignKey)
AiModel.objects.select_related('contract', 'created_by')
```

---

## Module 10: Testing

### 10.1 Running Tests

```bash
python3 manage.py test
python3 manage.py test aimodels  # Test specific app
```

### 10.2 Writing Tests

```python
# backend/aimodels/tests.py

from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from .models.aimodel import AiModel

class AiModelTests(APITestCase):

    def setUp(self):
        """Setup test data"""
        self.user = CustomUser.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        self.client.force_authenticate(user=self.user)

    def test_list_aimodels(self):
        """Test listing AI models"""
        response = self.client.get('/api/aimodels/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_aimodel(self):
        """Test creating an AI model"""
        data = {
            'name': 'Test Model',
            'contract': str(self.contract.id)
        }
        response = self.client.post('/api/aimodels/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
```

---

## Module 11: Best Practices

### 11.1 Soft Delete Pattern

Never permanently delete data. Use soft delete:

```python
# Model
deleted_at = models.DateTimeField(null=True)
deleted_by = models.ForeignKey(CustomUser, null=True)

# ViewSet
def get_queryset(self):
    return AiModel.objects.filter(deleted_at__isnull=True)

def perform_destroy(self, instance):
    instance.deleted_at = timezone.now()
    instance.deleted_by = self.request.user
    instance.save()
```

### 11.2 Logging User Actions

```python
from .log import LogViewSet

class AiModelViewSet(viewsets.ModelViewSet):

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
        LogViewSet.add_log(
            self.request,
            type=1,  # Create
            function='ai model',
            detail=self.request.data['name']
        )
```

### 11.3 Transaction Management

```python
from django.db import transaction

def perform_destroy(self, instance):
    with transaction.atomic():
        # All operations succeed or fail together
        instance.deleted_at = timezone.now()
        instance.save()

        # Delete related records
        instance.classes.update(deleted_at=timezone.now())
        instance.predictions.update(deleted_at=timezone.now())
```

---

## Module 12: Practice Exercises

### Exercise 3: Complete CRUD

Create a complete CRUD API for `Tag`:
1. Create model (from Exercise 1)
2. Create serializer (from Exercise 2)
3. Create ViewSet
4. Register in router

### Exercise 4: Add Filtering

Add query parameter filtering to TagViewSet:
- `?name=xxx` - Filter by name contains
- `?color=xxx` - Filter by exact color

### Exercise 5: Add Related Data

1. Add `tags` field to AiModel (ManyToMany)
2. Update serializer to include tags
3. Test with API requests

---

## Summary

### Key Concepts Learned

1. **Models** - Define database structure using Django ORM
2. **Serializers** - Convert between Python objects and JSON
3. **ViewSets** - Handle API request/response logic
4. **Routing** - Map URLs to views
5. **Authentication** - Secure APIs with JWT tokens
6. **Relationships** - Connect models with ForeignKey/ManyToMany

### API Request Flow

```
Client Request
    ↓
URL Router (urls.py)
    ↓
ViewSet (views/*.py)
    ↓
Serializer (serializers/*.py)
    ↓
Model (models/*.py)
    ↓
Database
```

### Useful Commands

#### Docker Compose (Recommended)

```bash
# Start/Stop services
docker compose up -d
docker compose down

# Django management commands
docker compose exec backend python manage.py runserver 0.0.0.0:8000
docker compose exec backend python manage.py shell
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py test
docker compose exec backend python manage.py createsuperuser

# View logs
docker compose logs -f backend
```

#### Local Development

```bash
# Development
python3 manage.py runserver
python3 manage.py shell

# Database
python3 manage.py makemigrations
python3 manage.py migrate
python3 manage.py dbshell

# Testing
python3 manage.py test

# Admin
python3 manage.py createsuperuser
```

---

## Additional Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django REST Framework](https://www.django-rest-framework.org/)
- [Simple JWT](https://django-rest-framework-simplejwt.readthedocs.io/)
- [Djoser Authentication](https://djoser.readthedocs.io/)
