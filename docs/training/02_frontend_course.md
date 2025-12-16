# Frontend Training Course (Vue.js 2 + Vuetify)

## Introduction

This training course covers Vue.js 2 frontend development for the AI Prediction project. By the end of this course, you will understand how to build modern web applications with Vue.js.

---

## Module 1: Environment Setup

### 1.1 Prerequisites
- Node.js 14+ and npm (for local setup)
- Git
- VS Code (recommended)
- Vue.js devtools (browser extension)

### 1.2 Setup Options

There are two ways to set up the development environment:
1. **Docker Compose (Recommended)** - Easiest setup, runs with backend and database
2. **Local Setup** - Traditional npm-based setup

---

### 1.3 Docker Compose Setup (Recommended)

Docker Compose runs the frontend with hot-reload along with the backend and MySQL database.

#### Prerequisites
- Docker Desktop installed and running
- Git

#### Starting the Services

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd ai_prediction

# Start all services (MySQL, Backend, Frontend)
docker compose up -d

# View frontend logs
docker compose logs -f frontend

# Services will be available at:
# - Frontend: http://localhost:8080
# - Backend API: http://localhost:8000
```

#### Useful Docker Commands for Frontend

```bash
# Rebuild frontend after package.json changes
docker compose build frontend
docker compose up -d frontend

# Run npm commands inside container
docker compose exec frontend npm run lint
docker compose exec frontend npm run build

# Access container shell
docker compose exec frontend sh

# View real-time logs
docker compose logs -f frontend

# Restart frontend only
docker compose restart frontend
```

#### Hot Reload

The Docker setup uses volume mounts and `CHOKIDAR_USEPOLLING=true` for hot-reload support. Changes to `.vue` and `.js` files will automatically refresh in the browser.

---

### 1.4 Local Setup (Alternative)

Use this method if you prefer not to use Docker.

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run serve
# Server runs at http://localhost:8080
```

**Note:** When using local setup, ensure the backend API is running (either via Docker or locally) and update the API URL if needed.

### 1.5 Build Commands

```bash
npm run serve   # Development server with hot-reload
npm run build   # Production build
npm run lint    # Lint and fix files
```

---

## Module 2: Project Structure

### 2.1 Frontend Layout

```
frontend/
├── public/                  # Static files
│   └── index.html          # HTML template
├── src/
│   ├── main.js             # Application entry point
│   ├── App.vue             # Root component
│   ├── components/         # Reusable components
│   │   ├── HeaderView.vue
│   │   ├── SnackView.vue
│   │   └── ...
│   ├── views/              # Page components
│   │   ├── LoginView.vue
│   │   ├── AIModelsView.vue
│   │   └── ...
│   ├── router/             # Vue Router configuration
│   │   └── index.js
│   ├── store/              # Vuex state management
│   │   ├── index.js
│   │   └── modules/
│   │       ├── account.js
│   │       ├── aimodel.js
│   │       └── ...
│   ├── helper/             # Utility functions
│   │   ├── axios.js
│   │   └── utils.js
│   ├── plugins/            # Vue plugins
│   │   └── vuetify.js
│   └── languages/          # i18n translations
│       └── ja/
└── package.json            # Dependencies
```

### 2.2 Key Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| Vue.js | 2.6 | Frontend framework |
| Vuetify | 2.x | UI component library |
| Vuex | 3.x | State management |
| Vue Router | 3.x | Client-side routing |
| Axios | - | HTTP client |

---

## Module 3: Vue.js Basics

### 3.1 Single File Components (.vue)

Vue components have three sections:

```vue
<template>
  <!-- HTML template -->
  <div class="my-component">
    <h1>{{ title }}</h1>
    <p>{{ message }}</p>
  </div>
</template>

<script>
// JavaScript logic
export default {
  name: 'MyComponent',
  data() {
    return {
      title: 'Hello',
      message: 'Welcome to Vue.js'
    }
  }
}
</script>

<style scoped>
/* Component-specific CSS (scoped = isolated) */
.my-component {
  padding: 20px;
}
</style>
```

### 3.2 Data Binding

```vue
<template>
  <div>
    <!-- Text interpolation -->
    <p>{{ message }}</p>

    <!-- Attribute binding -->
    <img :src="imageUrl">
    <button :disabled="isDisabled">Click</button>

    <!-- Two-way binding (forms) -->
    <input v-model="username">

    <!-- Event binding -->
    <button @click="handleClick">Submit</button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      message: 'Hello',
      imageUrl: '/img/photo.jpg',
      isDisabled: false,
      username: ''
    }
  },
  methods: {
    handleClick() {
      console.log('Button clicked!')
    }
  }
}
</script>
```

### 3.3 Directives

```vue
<template>
  <div>
    <!-- Conditional rendering -->
    <p v-if="isLoggedIn">Welcome back!</p>
    <p v-else>Please login</p>

    <!-- Show/hide (CSS display) -->
    <p v-show="isVisible">This can be toggled</p>

    <!-- List rendering -->
    <ul>
      <li v-for="item in items" :key="item.id">
        {{ item.name }}
      </li>
    </ul>

    <!-- Dynamic class -->
    <div :class="{ active: isActive, 'text-red': hasError }">
      Content
    </div>
  </div>
</template>
```

### 3.4 Component Lifecycle

```javascript
export default {
  // Before component is created
  beforeCreate() {},

  // After component is created (data reactive)
  created() {
    // Good for API calls
    this.fetchData()
  },

  // Before template is mounted to DOM
  beforeMount() {},

  // After mounted to DOM
  mounted() {
    // DOM is available
    console.log(this.$el)
  },

  // Before data update
  beforeUpdate() {},

  // After data update
  updated() {},

  // Before component destroyed
  beforeDestroy() {},

  // After component destroyed
  destroyed() {}
}
```

---

## Module 4: Components

### 4.1 Creating Components

```vue
<!-- src/components/CardView.vue -->
<template>
  <v-card class="ma-2">
    <v-card-title>{{ title }}</v-card-title>
    <v-card-text>{{ description }}</v-card-text>
    <v-card-actions>
      <v-btn @click="$emit('click')">
        {{ buttonText }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
export default {
  name: 'CardView',
  props: {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    buttonText: {
      type: String,
      default: 'Click'
    }
  }
}
</script>
```

### 4.2 Using Components

```vue
<template>
  <div>
    <CardView
      title="AI Model"
      description="Object detection model"
      buttonText="View Details"
      @click="handleCardClick"
    />
  </div>
</template>

<script>
import CardView from '@/components/CardView.vue'

export default {
  components: {
    CardView
  },
  methods: {
    handleCardClick() {
      console.log('Card clicked!')
    }
  }
}
</script>
```

### 4.3 Props (Parent to Child)

```javascript
// Child component
export default {
  props: {
    // Simple type
    message: String,

    // With validation
    count: {
      type: Number,
      required: true,
      default: 0,
      validator: (value) => value >= 0
    },

    // Object type
    user: {
      type: Object,
      default: () => ({})
    },

    // Array type
    items: {
      type: Array,
      default: () => []
    }
  }
}
```

### 4.4 Events (Child to Parent)

```vue
<!-- Child component -->
<template>
  <button @click="handleClick">Click me</button>
</template>

<script>
export default {
  methods: {
    handleClick() {
      // Emit event to parent
      this.$emit('button-clicked', { data: 'some data' })
    }
  }
}
</script>

<!-- Parent component -->
<template>
  <ChildComponent @button-clicked="onButtonClicked" />
</template>

<script>
export default {
  methods: {
    onButtonClicked(payload) {
      console.log(payload.data) // 'some data'
    }
  }
}
</script>
```

### 4.5 Refs (Direct DOM/Component Access)

```vue
<template>
  <div>
    <input ref="inputField">
    <SnackView ref="snackView" />
    <button @click="focusInput">Focus</button>
  </div>
</template>

<script>
export default {
  methods: {
    focusInput() {
      // Access DOM element
      this.$refs.inputField.focus()

      // Access child component methods
      this.$refs.snackView.showSuccess('Message sent!')
    }
  }
}
</script>
```

---

## Module 5: Vuetify UI Components

### 5.1 Layout Components

```vue
<template>
  <v-main>
    <!-- Container with padding -->
    <v-container fluid class="px-16">

      <!-- Grid system (12 columns) -->
      <v-row>
        <v-col cols="12" md="6">
          Half width on medium+
        </v-col>
        <v-col cols="12" md="6">
          Half width on medium+
        </v-col>
      </v-row>

      <!-- Flexbox helpers -->
      <div class="d-flex justify-space-between align-center">
        <span>Left</span>
        <span>Right</span>
      </div>

    </v-container>
  </v-main>
</template>
```

### 5.2 Common Components

```vue
<template>
  <div>
    <!-- Button -->
    <v-btn color="primary" @click="onClick" :loading="isLoading">
      <v-icon left>mdi-plus</v-icon>
      Create
    </v-btn>

    <!-- Card -->
    <v-card>
      <v-card-title>Title</v-card-title>
      <v-card-subtitle>Subtitle</v-card-subtitle>
      <v-card-text>Content here</v-card-text>
      <v-card-actions>
        <v-btn>Action</v-btn>
      </v-card-actions>
    </v-card>

    <!-- Text field -->
    <v-text-field
      v-model="name"
      label="Name"
      :rules="[rules.required]"
      outlined
    />

    <!-- Select -->
    <v-select
      v-model="selected"
      :items="options"
      item-text="name"
      item-value="id"
      label="Select option"
    />

    <!-- Switch -->
    <v-switch
      v-model="isEnabled"
      label="Enable feature"
      inset
    />

    <!-- Dialog -->
    <v-dialog v-model="showDialog" max-width="500">
      <v-card>
        <v-card-title>Dialog Title</v-card-title>
        <v-card-text>Dialog content</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="showDialog = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
```

### 5.3 Data Table

```vue
<template>
  <v-data-table
    :headers="headers"
    :items="items"
    :loading="isLoading"
    :items-per-page="10"
  >
    <!-- Custom column slot -->
    <template v-slot:item.actions="{ item }">
      <v-btn icon @click="editItem(item)">
        <v-icon>mdi-pencil</v-icon>
      </v-btn>
      <v-btn icon @click="deleteItem(item)">
        <v-icon color="error">mdi-delete</v-icon>
      </v-btn>
    </template>
  </v-data-table>
</template>

<script>
export default {
  data() {
    return {
      headers: [
        { text: 'Name', value: 'name' },
        { text: 'Email', value: 'email' },
        { text: 'Actions', value: 'actions', sortable: false }
      ],
      items: [],
      isLoading: false
    }
  }
}
</script>
```

### 5.4 Spacing Classes

```
Margin: ma-, mt-, mb-, ml-, mr-, mx-, my-
Padding: pa-, pt-, pb-, pl-, pr-, px-, py-

Sizes: 0-16 (0=0px, 1=4px, 2=8px, 3=12px, 4=16px, ...)

Examples:
- ma-4: margin all sides 16px
- px-6: padding left+right 24px
- mt-2: margin-top 8px
```

---

## Module 6: Vue Router

### 6.1 Router Configuration

```javascript
// src/router/index.js
import Vue from 'vue'
import VueRouter from 'vue-router'
import LoginView from '../views/LoginView'
import AIModelsView from '../views/AIModelsView'
import AIModelDetailView from '../views/AIModelDetailView'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'login',
    component: LoginView
  },
  {
    path: '/aimodels',
    name: 'aimodels',
    component: AIModelsView
  },
  {
    path: '/aimodel',
    name: 'aimodel',
    component: AIModelDetailView
  }
]

const router = new VueRouter({
  mode: 'hash',  // Uses # in URL (/#/aimodels)
  base: process.env.BASE_URL,
  routes
})

export default router
```

### 6.2 Navigation

```vue
<template>
  <div>
    <!-- Link navigation -->
    <router-link to="/aimodels">AI Models</router-link>
    <router-link :to="{ name: 'aimodel', params: { id: '123' } }">
      Model Detail
    </router-link>

    <!-- Button navigation -->
    <v-btn @click="goToModels">Go to Models</v-btn>
  </div>
</template>

<script>
export default {
  methods: {
    goToModels() {
      this.$router.push('/aimodels')

      // Or with named route
      this.$router.push({
        name: 'aimodel',
        params: { id: this.modelId }
      })
    }
  }
}
</script>
```

### 6.3 Route Parameters

```javascript
// Router config
{
  path: '/aimodel/:id',
  name: 'aimodel',
  component: AIModelDetailView
}

// In component
export default {
  mounted() {
    // Get route parameter
    const modelId = this.$route.params.id
    this.fetchModel(modelId)
  }
}
```

---

## Module 7: Vuex State Management

### 7.1 What is Vuex?

Vuex is a centralized state management pattern. It stores all shared data in one place.

```
┌─────────────────────────────────────┐
│              Vuex Store             │
│  ┌─────────┐  ┌─────────┐          │
│  │  State  │  │ Getters │          │
│  └────┬────┘  └────┬────┘          │
│       │            │               │
│  ┌────▼────────────▼────┐          │
│  │      Mutations       │          │
│  └──────────┬───────────┘          │
│             │                      │
│  ┌──────────▼───────────┐          │
│  │       Actions        │          │
│  └──────────────────────┘          │
└─────────────────────────────────────┘
              │
              ▼
     Vue Components
```

### 7.2 Store Structure

```javascript
// src/store/index.js
import Vue from 'vue'
import Vuex from 'vuex'
import createPersistedState from 'vuex-persistedstate'
import account from './modules/account'
import aimodel from './modules/aimodel'
import prediction from './modules/prediction'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    account,
    aimodel,
    prediction
  },
  plugins: [
    createPersistedState({
      paths: ['account.loggedInUser', 'account.token']
    })
  ]
})
```

### 7.3 Module Structure

```javascript
// src/store/modules/aimodel.js
import axios from 'axios'

// State - data storage
const state = {
  aimodels: {},
  selected_aimodel: {}
}

// Mutations - synchronous state changes
const mutations = {
  setAiModels(state, payload) {
    state.aimodels = payload
  },
  setSelectedAiModel(state, payload) {
    state.selected_aimodel = payload
  },
  addAiModel(state, aimodel) {
    state.aimodels.results.unshift(aimodel)
    state.aimodels.count += 1
  },
  deleteAiModel(state, modelId) {
    const index = state.aimodels.results.findIndex(m => m.id === modelId)
    if (index >= 0) {
      state.aimodels.results.splice(index, 1)
      state.aimodels.count -= 1
    }
  }
}

// Getters - computed state
const getters = {
  aimodels: (state) => state.aimodels,
  selected_aimodel: (state) => state.selected_aimodel
}

// Actions - async operations
const actions = {
  // Fetch AI models from API
  fetchAiModels({ commit }, params) {
    return new Promise((resolve, reject) => {
      axios.get('/api/aimodels/', { params })
        .then(res => {
          commit('setAiModels', res.data)
          resolve(res)
        })
        .catch(err => {
          reject(err)
        })
    })
  },

  // Create AI model
  createAiModel({ commit }, data) {
    return new Promise((resolve, reject) => {
      axios.post('/api/aimodels/', data)
        .then(res => {
          commit('addAiModel', res.data)
          resolve(res)
        })
        .catch(err => {
          reject(err)
        })
    })
  },

  // Delete AI model
  deleteAiModel({ commit }, modelId) {
    return new Promise((resolve, reject) => {
      axios.delete(`/api/aimodels/${modelId}/`)
        .then(res => {
          commit('deleteAiModel', modelId)
          resolve(res)
        })
        .catch(err => {
          reject(err)
        })
    })
  }
}

export default {
  state,
  mutations,
  getters,
  actions
}
```

### 7.4 Using Vuex in Components

```vue
<template>
  <div>
    <v-card v-for="model in aimodels" :key="model.id">
      {{ model.name }}
    </v-card>
    <v-btn @click="loadModels" :loading="isLoading">
      Load Models
    </v-btn>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  data() {
    return {
      isLoading: false
    }
  },

  computed: {
    // Map state to computed properties
    ...mapState({
      aimodels: state => state.aimodel.aimodels.results,
      currentUser: state => state.account.loggedInUser
    })
  },

  methods: {
    async loadModels() {
      this.isLoading = true
      try {
        // Dispatch action
        await this.$store.dispatch('fetchAiModels', { page: 1 })
      } catch (err) {
        console.error(err)
      } finally {
        this.isLoading = false
      }
    },

    async createModel() {
      const data = { name: 'New Model', contract: this.contractId }
      const res = await this.$store.dispatch('createAiModel', data)
      console.log('Created:', res.data)
    }
  },

  mounted() {
    this.loadModels()
  }
}
</script>
```

---

## Module 8: API Communication

### 8.1 Axios Configuration

```javascript
// src/helper/axios.js
import axios from 'axios'
import store from '../store'

// Set base URL
axios.defaults.baseURL = process.env.VUE_APP_API_URL || 'http://localhost:8000'

// Request interceptor - add auth token
axios.interceptors.request.use(
  config => {
    const token = store.state.account.token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// Response interceptor - handle errors
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // Token expired, redirect to login
      store.dispatch('logout')
    }
    return Promise.reject(error)
  }
)

export default axios
```

### 8.2 API Call Patterns

```javascript
// GET request
async fetchData() {
  try {
    const response = await axios.get('/api/aimodels/')
    this.models = response.data.results
  } catch (error) {
    console.error('Error:', error)
  }
}

// POST request
async createModel() {
  try {
    const response = await axios.post('/api/aimodels/', {
      name: 'New Model',
      contract: this.contractId
    })
    console.log('Created:', response.data)
  } catch (error) {
    console.error('Error:', error)
  }
}

// PUT request
async updateModel(modelId, data) {
  try {
    const response = await axios.put(`/api/aimodels/${modelId}/`, data)
    console.log('Updated:', response.data)
  } catch (error) {
    console.error('Error:', error)
  }
}

// DELETE request
async deleteModel(modelId) {
  try {
    await axios.delete(`/api/aimodels/${modelId}/`)
    console.log('Deleted successfully')
  } catch (error) {
    console.error('Error:', error)
  }
}

// File upload
async uploadFile(file) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('name', file.name)

  try {
    const response = await axios.post('/api/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    console.log('Uploaded:', response.data)
  } catch (error) {
    console.error('Error:', error)
  }
}
```

---

## Module 9: Project Example - AIModelsView

### 9.1 Component Structure

```vue
<!-- src/views/AIModelsView.vue -->
<template>
  <v-main>
    <!-- Header component -->
    <HeaderView />

    <v-container class="px-16" fluid>
      <!-- Page title -->
      <div class="mt-5">{{ $t('aimodel.ai_model_list') }}</div>

      <v-card>
        <!-- Toolbar -->
        <div class="d-flex px-4">
          <v-btn color="primary" @click="onCreateAiModelButton" :loading="is_loading">
            <v-icon>mdi-new-box</v-icon>
            {{ $t('common.create') }}
          </v-btn>
          <v-switch v-model="only_favorite" :label="$t('common.only_favorite')" class="ml-auto" />
        </div>

        <!-- Model cards -->
        <v-card class="mt-2 d-flex flex-wrap">
          <v-card
            v-for="aimodel in aimodels"
            :key="aimodel.id"
            v-show="!only_favorite || isFavorite(aimodel)"
            @click="onClickCard(aimodel)"
            class="ma-2"
          >
            <div class="d-flex flex-no-wrap">
              <!-- Thumbnail -->
              <v-avatar size="125" class="ma-3">
                <v-img v-if="aimodel.thumbnail" :src="aimodel.thumbnail" />
                <span v-else>NO IMAGE</span>
              </v-avatar>

              <div>
                <v-card-title>{{ aimodel.name }}</v-card-title>
                <v-card-subtitle>
                  Updated: {{ formatDate(aimodel.updated_at) }}
                </v-card-subtitle>

                <v-card-actions>
                  <!-- Favorite button -->
                  <v-btn icon @click.stop="toggleFavorite(aimodel)">
                    <v-icon :color="isFavorite(aimodel) ? 'orange' : ''">
                      mdi-star
                    </v-icon>
                  </v-btn>

                  <!-- Menu -->
                  <v-menu offset-y>
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn icon v-bind="attrs" v-on="on">
                        <v-icon>mdi-dots-horizontal</v-icon>
                      </v-btn>
                    </template>
                    <v-list>
                      <v-list-item @click="onEditButton(aimodel)">
                        <v-icon>mdi-pencil</v-icon>
                        Edit
                      </v-list-item>
                      <v-list-item @click="onDeleteButton(aimodel)">
                        <v-icon color="error">mdi-delete</v-icon>
                        Delete
                      </v-list-item>
                    </v-list>
                  </v-menu>
                </v-card-actions>
              </div>
            </div>
          </v-card>
        </v-card>

        <!-- Pagination -->
        <v-pagination v-model="page" :length="pageCount" />
      </v-card>
    </v-container>

    <!-- Edit dialog -->
    <AIModeInformationView
      ref="aiModelDialog"
      @onSuccess="onSuccess"
      @onError="onError"
    />

    <!-- Snackbar -->
    <SnackView ref="snackView" />

    <!-- Delete confirmation -->
    <DeleteVerifyDialogView
      :isOpen="showDeleteDialog"
      @deleteItem="confirmDelete"
      @closeDelete="showDeleteDialog = false"
    />
  </v-main>
</template>

<script>
import { mapState } from 'vuex'
import HeaderView from '../components/HeaderView'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import AIModeInformationView from '../components/AIModeInformationView'
import { dateTimeString } from '../helper/datetime'

export default {
  components: {
    HeaderView,
    SnackView,
    DeleteVerifyDialogView,
    AIModeInformationView
  },

  computed: {
    ...mapState({
      aimodels: state => state.aimodel.aimodels.results,
      totalCount: state => state.aimodel.aimodels.count,
      favorites: state => state.aimodel.favorite_aimodels.results
    }),

    pageCount() {
      return Math.ceil(this.totalCount / 10)
    }
  },

  data() {
    return {
      is_loading: false,
      only_favorite: false,
      page: 1,
      showDeleteDialog: false,
      deleteTarget: null
    }
  },

  watch: {
    page() {
      this.fetchModels()
    }
  },

  mounted() {
    this.fetchAll()
  },

  methods: {
    formatDate(datetime) {
      return dateTimeString(datetime)
    },

    async fetchAll() {
      this.is_loading = true
      try {
        await this.$store.dispatch('fetchFavoriteAiModels')
        await this.$store.dispatch('fetchAiModels', { page: this.page })
      } catch (err) {
        console.error(err)
      } finally {
        this.is_loading = false
      }
    },

    async fetchModels() {
      this.is_loading = true
      try {
        await this.$store.dispatch('fetchAiModels', { page: this.page })
      } finally {
        this.is_loading = false
      }
    },

    isFavorite(aimodel) {
      return this.favorites?.some(f => f.ai_model === aimodel.id && f.is_favorite)
    },

    onCreateAiModelButton() {
      this.$refs.aiModelDialog.init_ai_model()
      this.$refs.aiModelDialog.showDialog(true)
    },

    onEditButton(aimodel) {
      this.$refs.aiModelDialog.setEditAiModel({ ...aimodel })
      this.$refs.aiModelDialog.showDialog(true)
    },

    onDeleteButton(aimodel) {
      this.deleteTarget = aimodel
      this.showDeleteDialog = true
    },

    async confirmDelete() {
      try {
        await this.$store.dispatch('deleteAiModel', this.deleteTarget.id)
        this.$refs.snackView.showSuccess('Deleted successfully')
        this.fetchModels()
      } catch (err) {
        this.$refs.snackView.showError('Delete failed')
      } finally {
        this.showDeleteDialog = false
      }
    },

    async onClickCard(aimodel) {
      await this.$store.dispatch('setSelectedAiModel', aimodel)
      this.$router.push({ name: 'aimodel', params: { id: aimodel.id } })
    },

    onSuccess() {
      this.$refs.snackView.showSuccess('Success!')
      this.fetchModels()
    },

    onError(err) {
      this.$refs.snackView.showError(err.message)
    }
  }
}
</script>
```

---

## Module 10: Internationalization (i18n)

### 10.1 Translation Files

```javascript
// src/languages/ja/index.js
export default {
  common: {
    create: '新規作成',
    edit: '編集',
    delete: '削除',
    save: '保存',
    cancel: 'キャンセル',
    success_create: '作成しました',
    success_update: '更新しました',
    success_delete: '削除しました'
  },
  aimodel: {
    ai_model_list: 'AIモデル一覧',
    name: 'モデル名',
    overview: '概要',
    delete_dialog: {
      title: '削除確認',
      message: '本当に削除しますか？'
    }
  }
}
```

### 10.2 Using Translations

```vue
<template>
  <div>
    <!-- In template -->
    <h1>{{ $t('aimodel.ai_model_list') }}</h1>
    <v-btn>{{ $t('common.create') }}</v-btn>
  </div>
</template>

<script>
export default {
  methods: {
    showMessage() {
      // In JavaScript
      alert(this.$t('common.success_create'))
    }
  }
}
</script>
```

---

## Module 11: Practice Exercises

### Exercise 1: Create a Simple Component

Create `StatusBadge.vue`:
- Props: `status` (string: 'active', 'inactive', 'pending')
- Display colored badge based on status
- Use Vuetify `v-chip` component

### Exercise 2: Vuex Module

Create a `tags` Vuex module:
- State: `tags` array
- Actions: `fetchTags`, `createTag`, `deleteTag`
- Mutations: `setTags`, `addTag`, `removeTag`

### Exercise 3: Form Component

Create `TagFormDialog.vue`:
- Dialog with form fields: name, color
- Validation: name required, color must be hex format
- Emit events: `onSave`, `onCancel`

### Exercise 4: List View

Create `TagsView.vue`:
- Display list of tags using `v-data-table`
- Add/Edit/Delete functionality
- Use StatusBadge component
- Connect to tags Vuex module

---

## Module 12: Best Practices

### 12.1 Component Design

```javascript
// DO: Small, focused components
// DON'T: Large components with many responsibilities

// DO: Use computed properties for derived state
computed: {
  filteredItems() {
    return this.items.filter(i => i.active)
  }
}

// DON'T: Calculate in template
// {{ items.filter(i => i.active) }}
```

### 12.2 State Management

```javascript
// DO: Use Vuex for shared state
// Store: user data, API responses, app settings

// DON'T: Put everything in Vuex
// Component state: form inputs, UI toggles, loading states

// DO: Use mapState for cleaner code
computed: {
  ...mapState({
    user: state => state.account.loggedInUser
  })
}
```

### 12.3 API Calls

```javascript
// DO: Handle loading and error states
async fetchData() {
  this.isLoading = true
  this.error = null
  try {
    const res = await this.$store.dispatch('fetchItems')
  } catch (err) {
    this.error = err.message
  } finally {
    this.isLoading = false
  }
}

// DO: Show feedback to users
this.$refs.snackView.showSuccess('Saved!')
this.$refs.snackView.showError('Failed to save')
```

### 12.4 Event Naming

```javascript
// DO: Use kebab-case for events
this.$emit('item-selected', item)
this.$emit('dialog-closed')

// Parent listens with same case
<ChildComponent @item-selected="handleSelect" />
```

---

## Summary

### Key Concepts Learned

1. **Vue Components** - Single file components with template/script/style
2. **Data Binding** - v-model, v-bind, v-on
3. **Directives** - v-if, v-for, v-show
4. **Component Communication** - Props (down), Events (up)
5. **Vue Router** - Client-side routing
6. **Vuex** - Centralized state management
7. **Vuetify** - Material Design UI components
8. **API Integration** - Axios HTTP client

### Data Flow

```
User Action
    ↓
Component Method
    ↓
Vuex Action (async API call)
    ↓
Vuex Mutation (update state)
    ↓
Component Computed (reactive update)
    ↓
Template Re-render
```

### Useful Commands

#### Docker Compose (Recommended)

```bash
# Start/Stop all services
docker compose up -d
docker compose down

# Frontend-specific commands
docker compose logs -f frontend
docker compose exec frontend npm run lint
docker compose exec frontend npm run build
docker compose restart frontend
```

#### Local Development

```bash
npm run serve     # Start dev server
npm run build     # Production build
npm run lint      # Fix code style
```

---

## Additional Resources

- [Vue.js 2 Documentation](https://v2.vuejs.org/)
- [Vuetify 2 Documentation](https://v2.vuetifyjs.com/)
- [Vuex Documentation](https://vuex.vuejs.org/)
- [Vue Router Documentation](https://router.vuejs.org/)
- [Vue.js Style Guide](https://v2.vuejs.org/v2/style-guide/)
