# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Prediction is a web application for AI-based image prediction/inference, built with Django REST Framework backend and Vue.js 2 frontend. The system supports Roboflow integration for annotation data and TensorFlow.js for client-side inference.

## Development Commands

### Backend (Django)
```bash
cd backend
source ../venv/bin/activate
python3 manage.py runserver           # Run development server (port 8000)
python3 manage.py migrate             # Apply migrations
python3 manage.py makemigrations      # Create migrations
python3 manage.py createsuperuser     # Create admin user
python3 manage.py test                # Run tests
```

### Frontend (Vue.js)
```bash
cd frontend
npm install                           # Install dependencies
npm run serve                         # Dev server with hot-reload (port 8080)
npm run build                         # Production build
npm run lint                          # Lint and fix files
```

## Architecture

### Backend Structure
- **Django 3.2** with Django REST Framework
- **MySQL** database (database name: `ai_prediction`)
- **JWT authentication** via `djoser` and `djangorestframework-simplejwt`
- Custom user model using email instead of username (`users.CustomUser`)

Two Django apps:
- `users/` - Custom user authentication and management
- `aimodels/` - Core AI model functionality with models, serializers, and views organized in subdirectories

Key API endpoints (all under `/api/`):
- REST viewsets: users, contracts, aimodels, aimodelclasses, classpairs, annotations, predictions, buildings, logs
- `/api/predict` - Execute AI predictions
- `/api/roboflow/annotation/` - Roboflow annotation upload
- `/api/auth/` - Djoser authentication endpoints

### Frontend Structure
- **Vue 2.6** with Vuetify 2 UI framework
- **Vuex** for state management with persisted state
- **Vue Router** in hash mode

Vuex modules: `account`, `aimodel`, `prediction`, `annotation`, `log`, `roboflow`, `building`

Key libraries:
- `@tensorflow/tfjs` - Client-side ML inference
- `konva` - Canvas-based image manipulation
- `tesseract.js` - OCR functionality
- `pdfjs-dist` - PDF rendering

### Data Model Relationships
- `Contract` has many `AiModel`s and `CustomUser`s
- `AiModel` has many `AiModelClass`es and `AiModelFile`s
- `Building` contains predictions and drawing files
- `Prediction` stores inference results with bounding boxes

## Environment Configuration

Backend requires `.env` file in `backend/` directory. Copy from `.env.example`:
```
DB_USER, DB_PW, DB_HOST, DB_PORT
SITE_URL, STATIC_ROOT, MEDIA_ROOT
CORS_ALLOWED_ORIGINS, ALLOWED_HOSTS
LOG_DIR
```

Use `DJANGO_SETTINGS_MODULE=backend.settings.development` for local development or `backend.settings.production` for production.

## Key Features
- Image tiling for large images (configurable width, height, overlap ratio)
- Roboflow workspace/project integration for annotation management
- OCR support with language configuration
- Class pair mapping between AI model classes
