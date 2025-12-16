# Backend Training Assignments

This document contains practical assignments for the Django REST Framework training course. Complete these assignments in order to reinforce your learning.

---

## Assignment 1: Environment Setup (Day 1)

### Objective
Set up the development environment and run the project locally.

### Tasks

1. **Clone and Setup**
   - Clone the repository
   - Create Python virtual environment
   - Install dependencies from `requirements.txt`
   - Copy `.env.example` to `.env` and configure

2. **Database Setup**
   - Create MySQL database `ai_prediction`
   - Run migrations
   - Create a superuser account

3. **Verification**
   - Start the development server
   - Access Django admin at `http://localhost:8000/admin/`
   - Login with your superuser credentials

### Deliverables
- Screenshot of Django admin login page
- Screenshot of successful server startup in terminal

### Estimated Time: 2 hours

---

## Assignment 2: Understanding Models (Day 1-2)

### Objective
Understand Django ORM by exploring existing models.

### Tasks

1. **Model Exploration**
   - Read the following model files:
     - `backend/users/models.py`
     - `backend/aimodels/models/contract.py`
     - `backend/aimodels/models/aimodel.py`
     - `backend/aimodels/models/aimodelclass.py`

2. **Answer Questions**
   - What is the relationship between `Contract` and `AiModel`?
   - Why does `CustomUser` use email instead of username?
   - What is the purpose of `deleted_at` field?
   - How is UUID used as primary key?

3. **Database Exploration**
   ```bash
   python3 manage.py shell
   ```
   Run these commands and document results:
   ```python
   from aimodels.models.aimodel import AiModel
   from aimodels.models.contract import Contract

   # Count records
   AiModel.objects.count()
   Contract.objects.count()

   # List all contracts
   Contract.objects.all()

   # Filter AI models (not deleted)
   AiModel.objects.filter(deleted_at__isnull=True)
   ```

### Deliverables
- Written answers to the questions
- Screenshots of shell commands and results

### Estimated Time: 3 hours

---

## Assignment 3: Create a New Model (Day 2-3)

### Objective
Create a new Django model from scratch.

### Requirements

Create a `Tag` model for categorizing AI models.

**Model Specification:**
| Field | Type | Constraints |
|-------|------|-------------|
| id | UUIDField | Primary key, auto-generated |
| name | CharField | Max 64 characters, required |
| color | CharField | Max 7 characters (hex color), required |
| description | TextField | Max 256 characters, optional |
| created_at | DateTimeField | Auto-set on create |
| updated_at | DateTimeField | Auto-set on update |
| deleted_at | DateTimeField | Nullable, for soft delete |
| created_by | ForeignKey | To CustomUser, nullable |

### Tasks

1. **Create Model File**
   - Create `backend/aimodels/models/tag.py`
   - Define the `Tag` model class
   - Set `db_table = 'tags'`

2. **Register Model**
   - Add import to `backend/aimodels/models/__init__.py` (if exists)
   - Register in `backend/aimodels/admin.py`

3. **Create Migration**
   ```bash
   python3 manage.py makemigrations aimodels
   python3 manage.py migrate
   ```

4. **Test in Shell**
   ```python
   from aimodels.models.tag import Tag

   # Create a tag
   tag = Tag.objects.create(name='Important', color='#FF0000')
   print(tag.id, tag.name, tag.color)

   # List all tags
   Tag.objects.all()
   ```

5. **Test in Admin**
   - Login to Django admin
   - Create 3 tags through the admin interface

### Deliverables
- `tag.py` model file
- Screenshot of migration output
- Screenshot of Django admin showing created tags

### Estimated Time: 4 hours

---

## Assignment 4: Create Serializer (Day 3)

### Objective
Create a serializer for the Tag model.

### Tasks

1. **Create Serializer File**
   - Create `backend/aimodels/serializers/tag.py`

2. **Basic Serializer**
   ```python
   from rest_framework import serializers
   from ..models.tag import Tag

   class TagSerializer(serializers.ModelSerializer):
       class Meta:
           model = Tag
           fields = ['id', 'name', 'color', 'description',
                    'created_at', 'updated_at', 'created_by']
   ```

3. **Add Validation**
   - `name` must be at least 2 characters
   - `color` must start with `#` and be exactly 7 characters
   - `color` must be valid hex (only 0-9, A-F after #)

4. **Add Custom Output**
   - Add `created_by_name` field showing user's full name
   - Add `is_deleted` boolean field

5. **Test Serializer**
   ```python
   from aimodels.models.tag import Tag
   from aimodels.serializers.tag import TagSerializer

   tag = Tag.objects.first()
   serializer = TagSerializer(tag)
   print(serializer.data)

   # Test validation
   data = {'name': 'A', 'color': 'red'}
   serializer = TagSerializer(data=data)
   print(serializer.is_valid())
   print(serializer.errors)
   ```

### Deliverables
- `tag.py` serializer file
- Screenshot of serializer output in shell
- Screenshot of validation error output

### Estimated Time: 3 hours

---

## Assignment 5: Create ViewSet (Day 4)

### Objective
Create a complete CRUD API for Tags.

### Tasks

1. **Create ViewSet File**
   - Create `backend/aimodels/views/tag.py`

2. **Implement ViewSet**
   ```python
   from rest_framework import viewsets, permissions
   from django.utils import timezone
   from ..models.tag import Tag
   from ..serializers.tag import TagSerializer

   class TagViewSet(viewsets.ModelViewSet):
       queryset = Tag.objects.filter(deleted_at__isnull=True).order_by('-created_at')
       serializer_class = TagSerializer
       permission_classes = [permissions.IsAuthenticated]

       def perform_create(self, serializer):
           # TODO: Set created_by
           pass

       def perform_update(self, serializer):
           # TODO: Set updated_at
           pass

       def perform_destroy(self, instance):
           # TODO: Implement soft delete
           pass
   ```

3. **Register URL**
   - Add to `backend/backend/urls.py`:
   ```python
   from aimodels.views.tag import TagViewSet
   router.register(r'tags', TagViewSet)
   ```

4. **Test API Endpoints**
   Use curl or Postman to test:

   ```bash
   # Get auth token first
   curl -X POST http://localhost:8000/api/auth/jwt/create/ \
     -H "Content-Type: application/json" \
     -d '{"email": "your@email.com", "password": "yourpassword"}'

   # List tags
   curl http://localhost:8000/api/tags/ \
     -H "Authorization: Bearer YOUR_TOKEN"

   # Create tag
   curl -X POST http://localhost:8000/api/tags/ \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"name": "Urgent", "color": "#FF5733"}'

   # Get single tag
   curl http://localhost:8000/api/tags/TAG_ID/ \
     -H "Authorization: Bearer YOUR_TOKEN"

   # Update tag
   curl -X PUT http://localhost:8000/api/tags/TAG_ID/ \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"name": "Updated", "color": "#00FF00"}'

   # Delete tag
   curl -X DELETE http://localhost:8000/api/tags/TAG_ID/ \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

### Deliverables
- `tag.py` viewset file
- Updated `urls.py`
- Screenshots of all 5 API operations (list, create, get, update, delete)

### Estimated Time: 4 hours

---

## Assignment 6: Add Filtering and Search (Day 5)

### Objective
Add query parameter filtering to the Tag API.

### Tasks

1. **Install django-filter**
   ```bash
   pip install django-filter
   ```

2. **Update ViewSet**
   Add filtering capabilities:
   - `?name=xxx` - Filter by name contains (case-insensitive)
   - `?color=xxx` - Filter by exact color
   - `?search=xxx` - Search in name and description
   - `?ordering=name` or `?ordering=-created_at` - Sort results

3. **Implementation Hint**
   ```python
   from django_filters import rest_framework as filters

   class TagFilter(filters.FilterSet):
       name = filters.CharFilter(lookup_expr='icontains')
       # Add more filters...

       class Meta:
           model = Tag
           fields = ['name', 'color']

   class TagViewSet(viewsets.ModelViewSet):
       filterset_class = TagFilter
       search_fields = ['name', 'description']
       ordering_fields = ['name', 'created_at']
   ```

4. **Test Filters**
   ```bash
   # Filter by name
   curl "http://localhost:8000/api/tags/?name=urgent" \
     -H "Authorization: Bearer YOUR_TOKEN"

   # Filter by color
   curl "http://localhost:8000/api/tags/?color=%23FF0000" \
     -H "Authorization: Bearer YOUR_TOKEN"

   # Search
   curl "http://localhost:8000/api/tags/?search=important" \
     -H "Authorization: Bearer YOUR_TOKEN"

   # Order by name
   curl "http://localhost:8000/api/tags/?ordering=name" \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

### Deliverables
- Updated viewset with filtering
- Screenshots of filter operations

### Estimated Time: 3 hours

---

## Assignment 7: Add Relationship (Day 5-6)

### Objective
Add ManyToMany relationship between AiModel and Tag.

### Tasks

1. **Update AiModel Model**
   Add tags field to `backend/aimodels/models/aimodel.py`:
   ```python
   from .tag import Tag

   tags = models.ManyToManyField(
       Tag,
       related_name='ai_models',
       blank=True
   )
   ```

2. **Create Migration**
   ```bash
   python3 manage.py makemigrations
   python3 manage.py migrate
   ```

3. **Update AiModel Serializer**
   - Add `tags` field to serializer
   - Show tag details in `to_representation`

4. **Test Relationship**
   ```python
   from aimodels.models.aimodel import AiModel
   from aimodels.models.tag import Tag

   # Get an AI model
   aimodel = AiModel.objects.first()

   # Get a tag
   tag = Tag.objects.first()

   # Add tag to AI model
   aimodel.tags.add(tag)

   # List tags for AI model
   aimodel.tags.all()

   # Get AI models for a tag
   tag.ai_models.all()
   ```

5. **API Test**
   Update AI model with tags through API

### Deliverables
- Updated model file
- Updated serializer file
- Screenshots of relationship tests

### Estimated Time: 4 hours

---

## Assignment 8: Write Unit Tests (Day 6-7)

### Objective
Write comprehensive unit tests for the Tag API.

### Tasks

1. **Create Test File**
   Create `backend/aimodels/tests/test_tag.py`

2. **Test Cases to Implement**

   ```python
   from django.test import TestCase
   from rest_framework.test import APITestCase
   from rest_framework import status
   from users.models import CustomUser
   from aimodels.models.tag import Tag

   class TagModelTests(TestCase):
       """Model unit tests"""

       def test_create_tag(self):
           """Test creating a tag"""
           pass

       def test_tag_str_method(self):
           """Test __str__ returns name"""
           pass

       def test_soft_delete(self):
           """Test soft delete sets deleted_at"""
           pass

   class TagAPITests(APITestCase):
       """API integration tests"""

       def setUp(self):
           """Setup test user and authentication"""
           self.user = CustomUser.objects.create_user(
               email='test@example.com',
               password='testpass123'
           )
           self.client.force_authenticate(user=self.user)

       def test_list_tags(self):
           """Test GET /api/tags/"""
           pass

       def test_create_tag(self):
           """Test POST /api/tags/"""
           pass

       def test_create_tag_invalid_color(self):
           """Test validation rejects invalid color"""
           pass

       def test_get_tag(self):
           """Test GET /api/tags/{id}/"""
           pass

       def test_update_tag(self):
           """Test PUT /api/tags/{id}/"""
           pass

       def test_delete_tag(self):
           """Test DELETE /api/tags/{id}/ (soft delete)"""
           pass

       def test_unauthenticated_access(self):
           """Test API requires authentication"""
           pass

       def test_filter_by_name(self):
           """Test ?name= filter"""
           pass
   ```

3. **Run Tests**
   ```bash
   python3 manage.py test aimodels.tests.test_tag
   python3 manage.py test aimodels.tests.test_tag -v 2  # Verbose
   ```

### Deliverables
- Complete test file with all test cases passing
- Screenshot of test run output showing all tests pass

### Estimated Time: 5 hours

---

## Assignment 9: Add Logging (Day 7)

### Objective
Add activity logging to Tag operations.

### Tasks

1. **Study Existing Log System**
   - Read `backend/aimodels/models/log.py`
   - Read `backend/aimodels/views/log.py`
   - Understand `LogViewSet.add_log()` method

2. **Add Logging to TagViewSet**
   ```python
   from .log import LogViewSet

   class TagViewSet(viewsets.ModelViewSet):
       log_function_name = 'tag'

       def perform_create(self, serializer):
           serializer.save(created_by=self.request.user)
           LogViewSet.add_log(
               self.request,
               type=1,  # Create
               function=self.log_function_name,
               detail=self.request.data['name']
           )

       # Add logging to update and delete too
   ```

3. **Verify Logs**
   - Create, update, and delete tags through API
   - Check log records in database or admin

### Deliverables
- Updated viewset with logging
- Screenshots showing log entries

### Estimated Time: 2 hours

---

## Assignment 10: ONNX Model Inference (Day 8-10)

### Objective
Implement server-side AI inference using ONNX Runtime.

### Background

ONNX (Open Neural Network Exchange) is an open format for representing machine learning models. It allows models trained in frameworks like PyTorch or TensorFlow to be exported and run using ONNX Runtime, which provides optimized inference performance.

This project currently uses TensorFlow.js for client-side inference. In this assignment, you will implement server-side inference using ONNX Runtime as an alternative.

### Prerequisites

1. **Install ONNX Runtime**
   ```bash
   pip install onnxruntime
   pip install onnxruntime-gpu  # Optional: for GPU support
   pip install numpy
   pip install pillow
   ```

2. **Download Sample ONNX Model**
   - Download a YOLOv5 ONNX model or any object detection model
   - Place it in `media/ai_models/sample/weights/`

### Tasks

#### Task 1: Create ONNX Inference Service (4 hours)

Create `backend/aimodels/services/onnx_inference.py`:

```python
import numpy as np
import onnxruntime as ort
from PIL import Image
from typing import List, Dict, Tuple
import os


class ONNXInferenceService:
    """
    Service for running inference on ONNX models.
    Supports object detection models (YOLO format).
    """

    def __init__(self, model_path: str):
        """
        Initialize ONNX inference session.

        Args:
            model_path: Path to the .onnx model file
        """
        # TODO: Implement initialization
        # 1. Check if model file exists
        # 2. Create ONNX Runtime InferenceSession
        # 3. Get input/output names and shapes
        # 4. Store model metadata
        pass

    def preprocess_image(self, image_path: str, target_size: Tuple[int, int] = (640, 640)) -> np.ndarray:
        """
        Preprocess image for model input.

        Args:
            image_path: Path to image file
            target_size: Target size (width, height)

        Returns:
            Preprocessed numpy array ready for inference
        """
        # TODO: Implement preprocessing
        # 1. Load image with PIL
        # 2. Resize to target size
        # 3. Convert to RGB if needed
        # 4. Normalize pixel values (0-1 or as required by model)
        # 5. Transpose to NCHW format if needed
        # 6. Add batch dimension
        pass

    def run_inference(self, input_data: np.ndarray) -> np.ndarray:
        """
        Run inference on preprocessed input.

        Args:
            input_data: Preprocessed numpy array

        Returns:
            Raw model output
        """
        # TODO: Implement inference
        # 1. Run session with input data
        # 2. Return output
        pass

    def postprocess_detections(
        self,
        outputs: np.ndarray,
        confidence_threshold: float = 0.5,
        iou_threshold: float = 0.45,
        original_size: Tuple[int, int] = None
    ) -> List[Dict]:
        """
        Postprocess model outputs to get detection results.

        Args:
            outputs: Raw model output
            confidence_threshold: Minimum confidence score
            iou_threshold: IoU threshold for NMS
            original_size: Original image size for coordinate scaling

        Returns:
            List of detections with keys: class_id, confidence, bbox (x1, y1, x2, y2)
        """
        # TODO: Implement postprocessing
        # 1. Parse model output format
        # 2. Filter by confidence threshold
        # 3. Apply Non-Maximum Suppression (NMS)
        # 4. Scale coordinates to original image size
        # 5. Return formatted detections
        pass

    def detect(self, image_path: str, confidence_threshold: float = 0.5) -> List[Dict]:
        """
        Complete detection pipeline.

        Args:
            image_path: Path to image file
            confidence_threshold: Minimum confidence score

        Returns:
            List of detections
        """
        # TODO: Implement complete pipeline
        # 1. Get original image size
        # 2. Preprocess image
        # 3. Run inference
        # 4. Postprocess results
        # 5. Return detections
        pass


def non_max_suppression(boxes: np.ndarray, scores: np.ndarray, iou_threshold: float) -> List[int]:
    """
    Apply Non-Maximum Suppression to filter overlapping boxes.

    Args:
        boxes: Array of bounding boxes [N, 4] (x1, y1, x2, y2)
        scores: Array of confidence scores [N]
        iou_threshold: IoU threshold

    Returns:
        Indices of boxes to keep
    """
    # TODO: Implement NMS algorithm
    # 1. Sort boxes by score (descending)
    # 2. For each box, remove overlapping boxes with IoU > threshold
    # 3. Return indices of remaining boxes
    pass
```

#### Task 2: Create Prediction API Endpoint (3 hours)

Update `backend/aimodels/views/predict.py`:

```python
import os
import json
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.parsers import MultiPartParser, FormParser
from django.conf import settings
from ..models.aimodel import AiModel
from ..models.aimodelfile import AiModelFile
from ..models.prediction import Prediction
from ..services.onnx_inference import ONNXInferenceService


class ONNXPredictView(APIView):
    """
    API endpoint for ONNX model inference.
    """

    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, *args, **kwargs):
        """
        Run inference on uploaded image.

        Request:
            - model_id: UUID of AI model
            - image: Image file to process
            - confidence: (optional) Confidence threshold (default: 0.5)

        Response:
            - predictions: List of detections
            - model_name: Name of the model used
            - processing_time: Time taken for inference
        """
        # TODO: Implement endpoint
        # 1. Validate request data
        # 2. Get AI model and active ONNX file
        # 3. Save uploaded image temporarily
        # 4. Initialize ONNXInferenceService
        # 5. Run detection
        # 6. Map class IDs to class names
        # 7. Save prediction result to database
        # 8. Return response with detections
        pass

    def get_active_onnx_file(self, ai_model: AiModel) -> AiModelFile:
        """
        Get the active ONNX model file for an AI model.
        """
        # TODO: Implement
        # 1. Filter model files by is_active=True
        # 2. Filter by .onnx extension
        # 3. Return first match or raise error
        pass


class ONNXModelInfoView(APIView):
    """
    API endpoint to get ONNX model information.
    """

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, model_id, *args, **kwargs):
        """
        Get ONNX model metadata.

        Response:
            - input_shape: Model input shape
            - output_shape: Model output shape
            - class_count: Number of classes
        """
        # TODO: Implement
        pass
```

#### Task 3: Add URL Routes (30 minutes)

Update `backend/backend/urls.py`:

```python
from aimodels.views.predict import ONNXPredictView, ONNXModelInfoView

urlpatterns = [
    # ... existing routes
    path('api/predict/onnx', ONNXPredictView.as_view(), name='onnx-predict'),
    path('api/models/<uuid:model_id>/onnx-info', ONNXModelInfoView.as_view(), name='onnx-model-info'),
]
```

#### Task 4: Write Unit Tests (3 hours)

Create `backend/aimodels/tests/test_onnx_inference.py`:

```python
import os
import numpy as np
from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from unittest.mock import Mock, patch
from ..services.onnx_inference import ONNXInferenceService, non_max_suppression


class TestNonMaxSuppression(TestCase):
    """Test NMS algorithm"""

    def test_nms_removes_overlapping_boxes(self):
        """Test that NMS removes overlapping boxes"""
        boxes = np.array([
            [0, 0, 100, 100],
            [10, 10, 110, 110],  # Overlaps with first
            [200, 200, 300, 300],  # No overlap
        ])
        scores = np.array([0.9, 0.8, 0.7])
        result = non_max_suppression(boxes, scores, iou_threshold=0.5)
        # TODO: Assert correct indices are kept
        pass

    def test_nms_empty_input(self):
        """Test NMS with empty input"""
        pass

    def test_nms_single_box(self):
        """Test NMS with single box"""
        pass


class TestONNXInferenceService(TestCase):
    """Test ONNX inference service"""

    @patch('onnxruntime.InferenceSession')
    def test_initialization(self, mock_session):
        """Test service initialization"""
        pass

    def test_preprocess_image(self):
        """Test image preprocessing"""
        pass

    def test_postprocess_detections(self):
        """Test detection postprocessing"""
        pass


class TestONNXPredictAPI(APITestCase):
    """Test ONNX prediction API"""

    def setUp(self):
        # Setup test user and authentication
        pass

    def test_predict_requires_authentication(self):
        """Test that prediction requires auth"""
        pass

    def test_predict_missing_image(self):
        """Test error when image not provided"""
        pass

    def test_predict_invalid_model_id(self):
        """Test error with invalid model ID"""
        pass

    @patch.object(ONNXInferenceService, 'detect')
    def test_predict_success(self, mock_detect):
        """Test successful prediction"""
        pass
```

#### Task 5: Create Integration Example (2 hours)

Create a management command for testing:

`backend/aimodels/management/commands/test_onnx.py`:

```python
from django.core.management.base import BaseCommand
from aimodels.services.onnx_inference import ONNXInferenceService
import json


class Command(BaseCommand):
    help = 'Test ONNX inference on a sample image'

    def add_arguments(self, parser):
        parser.add_argument('model_path', type=str, help='Path to ONNX model')
        parser.add_argument('image_path', type=str, help='Path to test image')
        parser.add_argument('--confidence', type=float, default=0.5, help='Confidence threshold')

    def handle(self, *args, **options):
        model_path = options['model_path']
        image_path = options['image_path']
        confidence = options['confidence']

        self.stdout.write(f'Loading model: {model_path}')
        service = ONNXInferenceService(model_path)

        self.stdout.write(f'Running inference on: {image_path}')
        detections = service.detect(image_path, confidence_threshold=confidence)

        self.stdout.write(self.style.SUCCESS(f'Found {len(detections)} detections:'))
        for det in detections:
            self.stdout.write(json.dumps(det, indent=2))
```

### API Documentation

#### POST /api/predict/onnx

Run ONNX model inference on an image.

**Request:**
```
Content-Type: multipart/form-data

model_id: <uuid>
image: <file>
confidence: <float> (optional, default: 0.5)
```

**Response:**
```json
{
    "success": true,
    "model_name": "Object Detector v1",
    "processing_time_ms": 125.5,
    "image_size": [1920, 1080],
    "predictions": [
        {
            "class_id": 0,
            "class_name": "person",
            "confidence": 0.92,
            "bbox": {
                "x1": 100,
                "y1": 200,
                "x2": 300,
                "y2": 500
            }
        }
    ]
}
```

### Deliverables

1. **Source Files:**
   - `backend/aimodels/services/onnx_inference.py`
   - Updated `backend/aimodels/views/predict.py`
   - `backend/aimodels/tests/test_onnx_inference.py`
   - `backend/aimodels/management/commands/test_onnx.py`

2. **Documentation:**
   - API endpoint documentation
   - Setup instructions for ONNX models

3. **Screenshots:**
   - Successful API response with detections
   - Test command output
   - Unit test results (all passing)

4. **Test Results:**
   - Minimum 8 unit tests
   - All tests passing

### Bonus Challenges (Optional)

1. **GPU Acceleration** (+5 points)
   - Detect available GPU
   - Use CUDA execution provider when available

2. **Batch Processing** (+5 points)
   - Support multiple images in single request
   - Return results for all images

3. **Model Caching** (+5 points)
   - Cache loaded ONNX sessions
   - Implement LRU cache with max size

4. **Performance Metrics** (+3 points)
   - Log inference time per image
   - Track average processing time

### Estimated Time: 12 hours

---

## Assignment 11: Final Project (Day 11-13)

### Objective
Create a complete new feature: "AI Model Comments"

### Requirements

Build a comment system for AI Models where users can leave comments.

**Comment Model Specification:**
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ai_model | ForeignKey | Link to AiModel |
| user | ForeignKey | Comment author |
| content | TextField | Comment text (max 1000 chars) |
| parent | ForeignKey | Self-reference for replies (nullable) |
| created_at | DateTime | Auto-set |
| updated_at | DateTime | Auto-set |
| deleted_at | DateTime | Soft delete |

**API Endpoints:**
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/comments/?ai_model=xxx | List comments for AI model |
| POST | /api/comments/ | Create comment |
| GET | /api/comments/{id}/ | Get comment |
| PUT | /api/comments/{id}/ | Update comment |
| DELETE | /api/comments/{id}/ | Soft delete comment |

**Business Rules:**
1. Users can only edit/delete their own comments
2. Comments should include user name in response
3. Replies should be nested under parent comment
4. Deleted comments should show "[Deleted]" instead of content

### Tasks

1. Create `Comment` model
2. Create `CommentSerializer` with:
   - User name display
   - Nested replies
   - Deleted content handling
3. Create `CommentViewSet` with:
   - Filter by ai_model
   - Owner-only edit/delete
   - Soft delete
   - Activity logging
4. Register URL route
5. Write unit tests (minimum 8 test cases)
6. Test all endpoints manually

### Deliverables
- All source files (model, serializer, viewset, tests)
- API documentation (endpoint list with examples)
- Screenshots of all API operations
- Test run output showing all tests pass

### Estimated Time: 12 hours

---

## Grading Criteria

| Assignment | Points | Criteria |
|------------|--------|----------|
| 1. Environment Setup | 5 | Project runs locally |
| 2. Understanding Models | 10 | Correct answers, shell exploration |
| 3. Create Model | 15 | Model works, migration successful |
| 4. Create Serializer | 15 | Validation works, custom output |
| 5. Create ViewSet | 20 | All CRUD operations work |
| 6. Filtering | 10 | All filters work correctly |
| 7. Relationship | 10 | ManyToMany works |
| 8. Unit Tests | 20 | All tests pass, good coverage |
| 9. Logging | 5 | Logs created correctly |
| 10. ONNX Inference | 50 | Inference service works, API endpoint, tests |
| 11. Final Project | 40 | Complete, working feature |
| **Total** | **200** | |

### Bonus Points (Assignment 10)
| Bonus | Points |
|-------|--------|
| GPU Acceleration | +5 |
| Batch Processing | +5 |
| Model Caching | +5 |
| Performance Metrics | +3 |
| **Max Bonus** | **+18** |

### Grade Scale
- A: 180-200+ points (90%+)
- B: 160-179 points (80-89%)
- C: 140-159 points (70-79%)
- D: 120-139 points (60-69%)
- F: Below 120 points

---

## Submission Guidelines

1. Create a branch named `training/[your-name]`
2. Commit each assignment separately with clear messages
3. Create a pull request when complete
4. Include screenshots in PR description

### Commit Message Format
```
Assignment X: [Brief description]

- What you implemented
- Any challenges faced
- Questions for review
```

---

## Resources

- Django Documentation: https://docs.djangoproject.com/
- DRF Documentation: https://www.django-rest-framework.org/
- Project CLAUDE.md for development commands
- Ask your mentor for help if stuck for more than 30 minutes
