# Frontend Training Assignments

This document contains practical assignments for the Vue.js frontend training course. Complete these assignments in order to reinforce your learning.

---

## Assignment 1: Environment Setup (Day 1)

### Objective
Set up the frontend development environment and understand the project structure.

### Tasks

1. **Setup Environment**
   ```bash
   cd frontend
   npm install
   npm run serve
   ```

2. **Install Browser Extension**
   - Install Vue.js devtools for Chrome/Firefox
   - Open browser devtools and verify Vue tab appears

3. **Explore Project Structure**
   Review and document the purpose of:
   - `src/main.js`
   - `src/App.vue`
   - `src/router/index.js`
   - `src/store/index.js`
   - `src/plugins/vuetify.js`

4. **Configuration Check**
   - Find where the API base URL is configured
   - Find where Vuetify theme colors are set

### Deliverables
- Screenshot of running application at `localhost:8080`
- Screenshot of Vue devtools showing component tree
- Written document explaining each file's purpose

### Estimated Time: 2 hours

---

## Assignment 2: Vue.js Basics (Day 1-2)

### Objective
Practice Vue.js fundamentals by creating a simple component.

### Tasks

1. **Create Practice Component**
   Create `src/components/practice/CounterView.vue`:

   ```vue
   <template>
     <v-card class="pa-4">
       <v-card-title>Counter Practice</v-card-title>
       <v-card-text>
         <!-- TODO: Display count -->
         <!-- TODO: Add increment/decrement buttons -->
         <!-- TODO: Add reset button -->
         <!-- TODO: Show "Count is high!" when count > 10 -->
       </v-card-text>
     </v-card>
   </template>

   <script>
   export default {
     name: 'CounterView',
     data() {
       return {
         // TODO: Add count data
       }
     },
     computed: {
       // TODO: Add isHigh computed property
     },
     methods: {
       // TODO: Add increment, decrement, reset methods
     }
   }
   </script>
   ```

2. **Requirements**
   - Display current count value
   - Increment button (+1)
   - Decrement button (-1, minimum 0)
   - Reset button (set to 0)
   - Show warning message when count > 10
   - Use Vuetify components (v-btn, v-alert)

3. **Add Route**
   Add route to `src/router/index.js`:
   ```javascript
   {
     path: '/practice/counter',
     name: 'practice-counter',
     component: () => import('../components/practice/CounterView.vue')
   }
   ```

4. **Test**
   - Navigate to `/#/practice/counter`
   - Test all functionality
   - Check Vue devtools to see data changes

### Deliverables
- Complete `CounterView.vue` file
- Screenshot of working counter
- Screenshot of Vue devtools showing component data

### Estimated Time: 3 hours

---

## Assignment 3: Component Communication (Day 2-3)

### Objective
Learn props and events by creating parent-child components.

### Tasks

1. **Create Child Component**
   Create `src/components/practice/TaskItemView.vue`:

   ```vue
   <template>
     <v-list-item>
       <!-- TODO: Display task name -->
       <!-- TODO: Checkbox for completion -->
       <!-- TODO: Delete button -->
       <!-- TODO: Style completed tasks differently -->
     </v-list-item>
   </template>

   <script>
   export default {
     name: 'TaskItemView',
     props: {
       // TODO: Define task prop (Object, required)
     },
     methods: {
       // TODO: Emit 'toggle' event
       // TODO: Emit 'delete' event
     }
   }
   </script>
   ```

2. **Create Parent Component**
   Create `src/components/practice/TaskListView.vue`:

   ```vue
   <template>
     <v-card class="pa-4">
       <v-card-title>Task List</v-card-title>

       <!-- Add new task form -->
       <v-card-text>
         <v-text-field
           v-model="newTaskName"
           label="New Task"
           @keyup.enter="addTask"
           append-icon="mdi-plus"
           @click:append="addTask"
         />
       </v-card-text>

       <!-- Task list -->
       <v-list>
         <TaskItemView
           v-for="task in tasks"
           :key="task.id"
           :task="task"
           @toggle="toggleTask"
           @delete="deleteTask"
         />
       </v-list>

       <!-- Summary -->
       <v-card-text>
         Completed: {{ completedCount }} / {{ tasks.length }}
       </v-card-text>
     </v-card>
   </template>

   <script>
   import TaskItemView from './TaskItemView.vue'

   export default {
     name: 'TaskListView',
     components: { TaskItemView },
     data() {
       return {
         newTaskName: '',
         tasks: []
       }
     },
     computed: {
       completedCount() {
         // TODO: Return count of completed tasks
       }
     },
     methods: {
       addTask() {
         // TODO: Add new task to array
       },
       toggleTask(taskId) {
         // TODO: Toggle task completion
       },
       deleteTask(taskId) {
         // TODO: Remove task from array
       }
     }
   }
   </script>
   ```

3. **Requirements**
   - Add tasks with Enter key or button
   - Toggle task completion with checkbox
   - Delete tasks with button
   - Show completed count
   - Completed tasks should have strikethrough style
   - Empty task name should not be added

4. **Add Route**
   ```javascript
   {
     path: '/practice/tasks',
     name: 'practice-tasks',
     component: () => import('../components/practice/TaskListView.vue')
   }
   ```

### Deliverables
- Complete `TaskItemView.vue` and `TaskListView.vue`
- Screenshot showing task list with some completed tasks
- Document explaining the props and events flow

### Estimated Time: 4 hours

---

## Assignment 4: Vuex State Management (Day 3-4)

### Objective
Create a Vuex module and connect it to components.

### Tasks

1. **Create Vuex Module**
   Create `src/store/modules/practice.js`:

   ```javascript
   const state = {
     todos: [],
     filter: 'all' // 'all', 'active', 'completed'
   }

   const mutations = {
     ADD_TODO(state, todo) {
       // TODO: Add todo to array
     },
     TOGGLE_TODO(state, todoId) {
       // TODO: Toggle todo completed status
     },
     DELETE_TODO(state, todoId) {
       // TODO: Remove todo from array
     },
     SET_FILTER(state, filter) {
       // TODO: Set filter value
     },
     CLEAR_COMPLETED(state) {
       // TODO: Remove all completed todos
     }
   }

   const getters = {
     todos: state => state.todos,
     filter: state => state.filter,
     filteredTodos: state => {
       // TODO: Return filtered todos based on filter
     },
     activeCount: state => {
       // TODO: Return count of active (not completed) todos
     }
   }

   const actions = {
     addTodo({ commit }, text) {
       const todo = {
         id: Date.now(),
         text,
         completed: false,
         createdAt: new Date().toISOString()
       }
       commit('ADD_TODO', todo)
     },
     toggleTodo({ commit }, todoId) {
       commit('TOGGLE_TODO', todoId)
     },
     deleteTodo({ commit }, todoId) {
       commit('DELETE_TODO', todoId)
     },
     setFilter({ commit }, filter) {
       commit('SET_FILTER', filter)
     },
     clearCompleted({ commit }) {
       commit('CLEAR_COMPLETED')
     }
   }

   export default {
     namespaced: true,
     state,
     mutations,
     getters,
     actions
   }
   ```

2. **Register Module**
   Update `src/store/index.js`:
   ```javascript
   import practice from './modules/practice'

   modules: {
     // ... existing modules
     practice
   }
   ```

3. **Create Component**
   Create `src/components/practice/VuexTodoView.vue`:

   ```vue
   <template>
     <v-card class="pa-4" max-width="600">
       <v-card-title>Vuex Todo App</v-card-title>

       <!-- Add todo input -->
       <v-card-text>
         <v-text-field
           v-model="newTodo"
           label="What needs to be done?"
           @keyup.enter="addTodo"
           outlined
         />
       </v-card-text>

       <!-- Filter buttons -->
       <v-card-actions>
         <v-btn-toggle v-model="currentFilter" mandatory>
           <v-btn value="all">All</v-btn>
           <v-btn value="active">Active</v-btn>
           <v-btn value="completed">Completed</v-btn>
         </v-btn-toggle>
         <v-spacer />
         <v-btn text color="error" @click="clearCompleted">
           Clear Completed
         </v-btn>
       </v-card-actions>

       <!-- Todo list -->
       <v-list>
         <!-- TODO: Loop through filteredTodos -->
         <!-- TODO: Display checkbox and todo text -->
         <!-- TODO: Delete button -->
       </v-list>

       <!-- Footer -->
       <v-card-text class="text-center">
         {{ activeCount }} items left
       </v-card-text>
     </v-card>
   </template>

   <script>
   import { mapGetters, mapActions } from 'vuex'

   export default {
     name: 'VuexTodoView',
     data() {
       return {
         newTodo: ''
       }
     },
     computed: {
       ...mapGetters('practice', ['filteredTodos', 'activeCount', 'filter']),
       currentFilter: {
         get() {
           return this.filter
         },
         set(value) {
           this.setFilter(value)
         }
       }
     },
     methods: {
       ...mapActions('practice', [
         'addTodo',
         'toggleTodo',
         'deleteTodo',
         'setFilter',
         'clearCompleted'
       ]),
       handleAddTodo() {
         if (this.newTodo.trim()) {
           this.addTodo(this.newTodo.trim())
           this.newTodo = ''
         }
       }
     }
   }
   </script>
   ```

4. **Add Route and Test**
   - Add route for `/practice/vuex-todo`
   - Test all functionality
   - Check Vuex state in Vue devtools

### Deliverables
- Complete Vuex module `practice.js`
- Complete component `VuexTodoView.vue`
- Screenshot of Vue devtools showing Vuex state
- Screenshot of working todo app

### Estimated Time: 5 hours

---

## Assignment 5: API Integration (Day 4-5)

### Objective
Connect to backend API and display real data.

### Tasks

1. **Study Existing Code**
   - Read `src/store/modules/aimodel.js`
   - Read `src/helper/axios.js`
   - Understand how API calls are made

2. **Create Tag Store Module**
   Create `src/store/modules/tag.js`:

   ```javascript
   import axios from 'axios'

   const state = {
     tags: [],
     loading: false,
     error: null
   }

   const mutations = {
     SET_TAGS(state, tags) {
       state.tags = tags
     },
     SET_LOADING(state, loading) {
       state.loading = loading
     },
     SET_ERROR(state, error) {
       state.error = error
     },
     ADD_TAG(state, tag) {
       state.tags.unshift(tag)
     },
     UPDATE_TAG(state, updatedTag) {
       const index = state.tags.findIndex(t => t.id === updatedTag.id)
       if (index !== -1) {
         state.tags.splice(index, 1, updatedTag)
       }
     },
     DELETE_TAG(state, tagId) {
       state.tags = state.tags.filter(t => t.id !== tagId)
     }
   }

   const getters = {
     tags: state => state.tags,
     loading: state => state.loading,
     error: state => state.error
   }

   const actions = {
     async fetchTags({ commit }) {
       commit('SET_LOADING', true)
       commit('SET_ERROR', null)
       try {
         const response = await axios.get('/api/tags/')
         commit('SET_TAGS', response.data.results || response.data)
       } catch (error) {
         commit('SET_ERROR', error.message)
         throw error
       } finally {
         commit('SET_LOADING', false)
       }
     },

     async createTag({ commit }, tagData) {
       // TODO: Implement create tag
     },

     async updateTag({ commit }, { tagId, data }) {
       // TODO: Implement update tag
     },

     async deleteTag({ commit }, tagId) {
       // TODO: Implement delete tag
     }
   }

   export default {
     namespaced: true,
     state,
     mutations,
     getters,
     actions
   }
   ```

3. **Create Tags List Component**
   Create `src/views/TagsView.vue`:

   ```vue
   <template>
     <v-main>
       <HeaderView />

       <v-container class="px-16" fluid>
         <div class="mt-5">Tags Management</div>

         <v-card>
           <!-- Toolbar -->
           <div class="d-flex px-4 py-2">
             <v-btn color="primary" @click="openCreateDialog">
               <v-icon left>mdi-plus</v-icon>
               Create Tag
             </v-btn>
           </div>

           <!-- Loading state -->
           <v-progress-linear v-if="loading" indeterminate />

           <!-- Error state -->
           <v-alert v-if="error" type="error" class="ma-4">
             {{ error }}
           </v-alert>

           <!-- Tags table -->
           <v-data-table
             :headers="headers"
             :items="tags"
             :loading="loading"
           >
             <!-- Color column -->
             <template v-slot:item.color="{ item }">
               <v-chip :color="item.color" small dark>
                 {{ item.color }}
               </v-chip>
             </template>

             <!-- Actions column -->
             <template v-slot:item.actions="{ item }">
               <v-btn icon small @click="openEditDialog(item)">
                 <v-icon small>mdi-pencil</v-icon>
               </v-btn>
               <v-btn icon small @click="confirmDelete(item)">
                 <v-icon small color="error">mdi-delete</v-icon>
               </v-btn>
             </template>
           </v-data-table>
         </v-card>

         <!-- Create/Edit Dialog -->
         <v-dialog v-model="showDialog" max-width="500">
           <v-card>
             <v-card-title>
               {{ editingTag ? 'Edit Tag' : 'Create Tag' }}
             </v-card-title>
             <v-card-text>
               <v-text-field
                 v-model="form.name"
                 label="Name"
                 :rules="[v => !!v || 'Name is required']"
                 outlined
               />
               <v-text-field
                 v-model="form.color"
                 label="Color"
                 :rules="[v => /^#[0-9A-Fa-f]{6}$/.test(v) || 'Invalid color']"
                 outlined
               >
                 <template v-slot:prepend>
                   <div
                     :style="{ backgroundColor: form.color, width: '24px', height: '24px', borderRadius: '4px' }"
                   />
                 </template>
               </v-text-field>
               <v-textarea
                 v-model="form.description"
                 label="Description"
                 outlined
                 rows="3"
               />
             </v-card-text>
             <v-card-actions>
               <v-spacer />
               <v-btn text @click="closeDialog">Cancel</v-btn>
               <v-btn color="primary" @click="saveTag" :loading="saving">
                 Save
               </v-btn>
             </v-card-actions>
           </v-card>
         </v-dialog>

         <!-- Delete Confirmation -->
         <v-dialog v-model="showDeleteDialog" max-width="400">
           <v-card>
             <v-card-title>Delete Tag</v-card-title>
             <v-card-text>
               Are you sure you want to delete "{{ deletingTag?.name }}"?
             </v-card-text>
             <v-card-actions>
               <v-spacer />
               <v-btn text @click="showDeleteDialog = false">Cancel</v-btn>
               <v-btn color="error" @click="deleteTag" :loading="deleting">
                 Delete
               </v-btn>
             </v-card-actions>
           </v-card>
         </v-dialog>

         <!-- Snackbar -->
         <SnackView ref="snackView" />
       </v-container>
     </v-main>
   </template>

   <script>
   import { mapGetters, mapActions } from 'vuex'
   import HeaderView from '../components/HeaderView'
   import SnackView from '../components/SnackView'

   export default {
     name: 'TagsView',
     components: { HeaderView, SnackView },

     data() {
       return {
         headers: [
           { text: 'Name', value: 'name' },
           { text: 'Color', value: 'color' },
           { text: 'Description', value: 'description' },
           { text: 'Actions', value: 'actions', sortable: false }
         ],
         showDialog: false,
         showDeleteDialog: false,
         editingTag: null,
         deletingTag: null,
         saving: false,
         deleting: false,
         form: {
           name: '',
           color: '#000000',
           description: ''
         }
       }
     },

     computed: {
       ...mapGetters('tag', ['tags', 'loading', 'error'])
     },

     mounted() {
       this.fetchTags()
     },

     methods: {
       ...mapActions('tag', ['fetchTags', 'createTag', 'updateTag', 'deleteTag']),

       openCreateDialog() {
         // TODO: Reset form and show dialog
       },

       openEditDialog(tag) {
         // TODO: Set form values and show dialog
       },

       closeDialog() {
         // TODO: Close dialog and reset
       },

       async saveTag() {
         // TODO: Create or update tag
       },

       confirmDelete(tag) {
         // TODO: Show delete confirmation
       },

       async handleDelete() {
         // TODO: Delete tag
       }
     }
   }
   </script>
   ```

4. **Add Route**
   ```javascript
   {
     path: '/tags',
     name: 'tags',
     component: () => import('../views/TagsView.vue')
   }
   ```

### Deliverables
- Complete `tag.js` Vuex module
- Complete `TagsView.vue` component
- Screenshot of tags list with data
- Screenshot of create/edit dialog

### Estimated Time: 6 hours

---

## Assignment 6: Form Validation (Day 5-6)

### Objective
Implement proper form validation with Vuetify.

### Tasks

1. **Create Validated Form Component**
   Create `src/components/practice/TagFormView.vue`:

   ```vue
   <template>
     <v-card max-width="500" class="mx-auto pa-4">
       <v-card-title>Tag Form with Validation</v-card-title>

       <v-form ref="form" v-model="valid">
         <v-card-text>
           <!-- Name field -->
           <v-text-field
             v-model="form.name"
             label="Tag Name"
             :rules="nameRules"
             counter="64"
             outlined
             required
           />

           <!-- Color field -->
           <v-text-field
             v-model="form.color"
             label="Color (Hex)"
             :rules="colorRules"
             placeholder="#FF0000"
             outlined
             required
           >
             <template v-slot:prepend>
               <v-menu offset-y>
                 <template v-slot:activator="{ on }">
                   <div
                     v-on="on"
                     :style="{
                       backgroundColor: form.color,
                       width: '30px',
                       height: '30px',
                       borderRadius: '4px',
                       cursor: 'pointer',
                       border: '1px solid #ccc'
                     }"
                   />
                 </template>
                 <v-color-picker v-model="form.color" />
               </v-menu>
             </template>
           </v-text-field>

           <!-- Description field -->
           <v-textarea
             v-model="form.description"
             label="Description"
             :rules="descriptionRules"
             counter="256"
             outlined
             rows="3"
           />

           <!-- Priority field -->
           <v-select
             v-model="form.priority"
             :items="priorityOptions"
             label="Priority"
             :rules="[v => !!v || 'Priority is required']"
             outlined
           />

           <!-- Active switch -->
           <v-switch
             v-model="form.isActive"
             label="Active"
             inset
           />
         </v-card-text>

         <v-card-actions>
           <v-btn text @click="resetForm">Reset</v-btn>
           <v-spacer />
           <v-btn
             color="primary"
             :disabled="!valid"
             @click="submitForm"
           >
             Submit
           </v-btn>
         </v-card-actions>
       </v-form>

       <!-- Result display -->
       <v-card-text v-if="submitted">
         <v-alert type="success">
           Form submitted successfully!
           <pre>{{ JSON.stringify(form, null, 2) }}</pre>
         </v-alert>
       </v-card-text>
     </v-card>
   </template>

   <script>
   export default {
     name: 'TagFormView',

     data() {
       return {
         valid: false,
         submitted: false,
         form: {
           name: '',
           color: '#000000',
           description: '',
           priority: null,
           isActive: true
         },
         priorityOptions: [
           { text: 'High', value: 'high' },
           { text: 'Medium', value: 'medium' },
           { text: 'Low', value: 'low' }
         ],
         nameRules: [
           v => !!v || 'Name is required',
           v => v.length >= 2 || 'Name must be at least 2 characters',
           v => v.length <= 64 || 'Name must be 64 characters or less',
           v => /^[a-zA-Z0-9\s-_]+$/.test(v) || 'Name can only contain letters, numbers, spaces, hyphens, and underscores'
         ],
         colorRules: [
           v => !!v || 'Color is required',
           v => /^#[0-9A-Fa-f]{6}$/.test(v) || 'Color must be valid hex format (#RRGGBB)'
         ],
         descriptionRules: [
           v => !v || v.length <= 256 || 'Description must be 256 characters or less'
         ]
       }
     },

     methods: {
       submitForm() {
         if (this.$refs.form.validate()) {
           this.submitted = true
           // In real app: this.$emit('submit', this.form)
         }
       },

       resetForm() {
         this.$refs.form.reset()
         this.submitted = false
       }
     }
   }
   </script>
   ```

2. **Add Route and Test**
   - Add route for `/practice/tag-form`
   - Test all validation rules
   - Test form submission and reset

### Deliverables
- Complete `TagFormView.vue` component
- Screenshots showing:
  - Empty form with validation errors
  - Form with invalid color format
  - Successfully validated and submitted form

### Estimated Time: 3 hours

---

## Assignment 7: Reusable Dialog Component (Day 6)

### Objective
Create a reusable confirmation dialog component.

### Tasks

1. **Create Dialog Component**
   Create `src/components/practice/ConfirmDialogView.vue`:

   ```vue
   <template>
     <v-dialog
       :value="value"
       @input="$emit('input', $event)"
       :max-width="maxWidth"
       persistent
     >
       <v-card>
         <v-card-title :class="titleClass">
           <v-icon v-if="icon" left :color="iconColor">{{ icon }}</v-icon>
           {{ title }}
         </v-card-title>

         <v-card-text class="pt-4">
           <slot>{{ message }}</slot>
         </v-card-text>

         <v-card-actions>
           <v-spacer />
           <v-btn
             text
             @click="$emit('cancel')"
             :disabled="loading"
           >
             {{ cancelText }}
           </v-btn>
           <v-btn
             :color="confirmColor"
             @click="$emit('confirm')"
             :loading="loading"
           >
             {{ confirmText }}
           </v-btn>
         </v-card-actions>
       </v-card>
     </v-dialog>
   </template>

   <script>
   export default {
     name: 'ConfirmDialogView',

     props: {
       value: {
         type: Boolean,
         default: false
       },
       title: {
         type: String,
         default: 'Confirm'
       },
       message: {
         type: String,
         default: 'Are you sure?'
       },
       confirmText: {
         type: String,
         default: 'Confirm'
       },
       cancelText: {
         type: String,
         default: 'Cancel'
       },
       confirmColor: {
         type: String,
         default: 'primary'
       },
       icon: {
         type: String,
         default: null
       },
       iconColor: {
         type: String,
         default: null
       },
       maxWidth: {
         type: [String, Number],
         default: 400
       },
       loading: {
         type: Boolean,
         default: false
       },
       type: {
         type: String,
         default: 'default', // 'default', 'warning', 'danger', 'success'
         validator: v => ['default', 'warning', 'danger', 'success'].includes(v)
       }
     },

     computed: {
       titleClass() {
         // TODO: Return class based on type
       },
       computedIcon() {
         // TODO: Return default icon based on type if not provided
       },
       computedIconColor() {
         // TODO: Return default icon color based on type
       }
     }
   }
   </script>
   ```

2. **Create Demo Page**
   Create `src/components/practice/ConfirmDialogDemo.vue`:

   ```vue
   <template>
     <v-container>
       <v-card class="pa-4">
         <v-card-title>Confirm Dialog Demo</v-card-title>

         <v-card-text>
           <v-btn class="ma-2" @click="showDefault = true">
             Default Dialog
           </v-btn>

           <v-btn class="ma-2" color="warning" @click="showWarning = true">
             Warning Dialog
           </v-btn>

           <v-btn class="ma-2" color="error" @click="showDanger = true">
             Danger Dialog
           </v-btn>

           <v-btn class="ma-2" color="success" @click="showSuccess = true">
             Success Dialog
           </v-btn>

           <v-btn class="ma-2" @click="showCustom = true">
             Custom Content Dialog
           </v-btn>
         </v-card-text>

         <!-- Result display -->
         <v-card-text>
           <v-alert v-if="result" :type="result.type">
             {{ result.message }}
           </v-alert>
         </v-card-text>
       </v-card>

       <!-- Default dialog -->
       <ConfirmDialogView
         v-model="showDefault"
         title="Confirm Action"
         message="Do you want to proceed?"
         @confirm="handleConfirm('default')"
         @cancel="handleCancel('default')"
       />

       <!-- Warning dialog -->
       <ConfirmDialogView
         v-model="showWarning"
         type="warning"
         title="Warning"
         message="This action may have consequences."
         confirm-text="Proceed"
         @confirm="handleConfirm('warning')"
         @cancel="handleCancel('warning')"
       />

       <!-- Danger dialog -->
       <ConfirmDialogView
         v-model="showDanger"
         type="danger"
         title="Delete Item"
         message="This action cannot be undone. Are you sure?"
         confirm-text="Delete"
         confirm-color="error"
         @confirm="handleConfirm('danger')"
         @cancel="handleCancel('danger')"
       />

       <!-- Custom content dialog -->
       <ConfirmDialogView
         v-model="showCustom"
         title="Custom Content"
         @confirm="handleConfirm('custom')"
         @cancel="handleCancel('custom')"
       >
         <div>
           <p>This dialog has custom content using slots.</p>
           <v-text-field
             v-model="customInput"
             label="Enter something"
             outlined
             dense
           />
         </div>
       </ConfirmDialogView>
     </v-container>
   </template>

   <script>
   import ConfirmDialogView from './ConfirmDialogView.vue'

   export default {
     name: 'ConfirmDialogDemo',
     components: { ConfirmDialogView },

     data() {
       return {
         showDefault: false,
         showWarning: false,
         showDanger: false,
         showSuccess: false,
         showCustom: false,
         customInput: '',
         result: null
       }
     },

     methods: {
       handleConfirm(type) {
         this.result = {
           type: 'success',
           message: `${type} dialog confirmed!`
         }
         this.closeAll()
       },

       handleCancel(type) {
         this.result = {
           type: 'info',
           message: `${type} dialog cancelled`
         }
         this.closeAll()
       },

       closeAll() {
         this.showDefault = false
         this.showWarning = false
         this.showDanger = false
         this.showSuccess = false
         this.showCustom = false
       }
     }
   }
   </script>
   ```

### Deliverables
- Complete `ConfirmDialogView.vue` component
- Complete `ConfirmDialogDemo.vue` demo page
- Screenshots of all dialog types

### Estimated Time: 4 hours

---

## Assignment 8: Data Visualization (Day 7)

### Objective
Create a dashboard component with charts and statistics.

### Tasks

1. **Install Chart Library**
   ```bash
   npm install vue-chartjs chart.js@2.9.4
   ```

2. **Create Dashboard Component**
   Create `src/components/practice/DashboardView.vue`:

   Requirements:
   - Display summary cards (total models, total predictions, etc.)
   - Show pie chart of AI model categories
   - Show bar chart of predictions per month
   - Show recent activity list

3. **Mock Data**
   Create mock data for testing:
   ```javascript
   const mockData = {
     summary: {
       totalModels: 12,
       totalPredictions: 1543,
       totalUsers: 8,
       activeModels: 5
     },
     modelsByCategory: {
       labels: ['Object Detection', 'Classification', 'Segmentation'],
       data: [5, 4, 3]
     },
     predictionsByMonth: {
       labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
       data: [120, 190, 250, 310, 280, 393]
     }
   }
   ```

### Deliverables
- Complete dashboard component
- Screenshots showing charts and statistics

### Estimated Time: 5 hours

---

## Assignment 9: Image Upload Component (Day 8)

### Objective
Create a drag-and-drop image upload component.

### Tasks

1. **Study Existing Component**
   - Read `src/components/FileDragAndDropView.vue`
   - Understand how file handling works

2. **Create Image Upload Component**
   Create `src/components/practice/ImageUploadView.vue`:

   Requirements:
   - Drag and drop area
   - Click to select file
   - Image preview before upload
   - File type validation (only images)
   - File size validation (max 5MB)
   - Upload progress indicator
   - Multiple file support
   - Remove uploaded file

3. **Features to Implement**
   ```vue
   <template>
     <div>
       <!-- Drop zone -->
       <div
         class="drop-zone"
         :class="{ 'drag-over': isDragging }"
         @drop.prevent="handleDrop"
         @dragover.prevent="isDragging = true"
         @dragleave="isDragging = false"
         @click="triggerFileInput"
       >
         <v-icon size="64">mdi-cloud-upload</v-icon>
         <p>Drag & drop images here or click to select</p>
         <input
           ref="fileInput"
           type="file"
           accept="image/*"
           multiple
           hidden
           @change="handleFileSelect"
         />
       </div>

       <!-- Preview grid -->
       <div class="preview-grid">
         <div v-for="(file, index) in files" :key="index" class="preview-item">
           <img :src="file.preview" />
           <v-btn icon small @click="removeFile(index)">
             <v-icon>mdi-close</v-icon>
           </v-btn>
           <v-progress-linear
             v-if="file.uploading"
             :value="file.progress"
           />
         </div>
       </div>

       <!-- Upload button -->
       <v-btn
         v-if="files.length"
         color="primary"
         @click="uploadFiles"
         :loading="uploading"
       >
         Upload {{ files.length }} files
       </v-btn>
     </div>
   </template>
   ```

### Deliverables
- Complete `ImageUploadView.vue` component
- Screenshots showing:
  - Empty drop zone
  - Dragging state
  - Multiple images preview
  - Upload progress

### Estimated Time: 5 hours

---

## Assignment 10: Final Project (Day 9-12)

### Objective
Build a complete feature: "Model Training History"

### Requirements

Create a training history feature that displays AI model training records.

**Features:**
1. **List View**
   - Table showing training history
   - Columns: Model name, Start time, End time, Status, Accuracy
   - Sortable columns
   - Pagination
   - Filter by status (Running, Completed, Failed)
   - Search by model name

2. **Detail Dialog**
   - Training parameters
   - Training metrics chart (loss over epochs)
   - Log output display

3. **Create Training Dialog**
   - Select AI model
   - Set training parameters (epochs, batch size, learning rate)
   - Start training button

4. **Vuex Store**
   - Store training history
   - Actions for CRUD operations
   - Real-time status updates (mock)

5. **Components to Create**
   - `TrainingHistoryView.vue` - Main page
   - `TrainingDetailDialog.vue` - Detail dialog
   - `TrainingCreateDialog.vue` - Create dialog
   - `TrainingMetricsChart.vue` - Chart component
   - `store/modules/training.js` - Vuex module

### Mock API Data
```javascript
const mockTrainings = [
  {
    id: '1',
    modelId: 'model-1',
    modelName: 'Object Detector v1',
    status: 'completed',
    startedAt: '2024-01-15T10:00:00Z',
    completedAt: '2024-01-15T14:30:00Z',
    parameters: {
      epochs: 100,
      batchSize: 32,
      learningRate: 0.001
    },
    metrics: {
      accuracy: 0.945,
      loss: 0.052,
      epochs: [/* loss values */]
    }
  }
]
```

### Tasks

1. Create all required components
2. Implement Vuex module
3. Connect components to store
4. Add routes
5. Implement all CRUD operations
6. Add form validation
7. Create charts for metrics
8. Handle loading and error states

### Deliverables
- All source files
- Route configuration
- Screenshots of:
  - List view with data
  - Filtered and sorted list
  - Detail dialog with chart
  - Create dialog with validation
- Brief documentation explaining component structure

### Estimated Time: 16 hours

---

## Grading Criteria

| Assignment | Points | Criteria |
|------------|--------|----------|
| 1. Environment Setup | 5 | Project runs, devtools work |
| 2. Vue.js Basics | 10 | Counter works correctly |
| 3. Component Communication | 15 | Props/events work correctly |
| 4. Vuex State Management | 20 | Store works, components connected |
| 5. API Integration | 25 | CRUD operations work |
| 6. Form Validation | 10 | All validations work |
| 7. Reusable Dialog | 15 | Component is flexible and reusable |
| 8. Data Visualization | 15 | Charts display correctly |
| 9. Image Upload | 15 | Upload functionality works |
| 10. Final Project | 50 | Complete, working feature |
| **Total** | **180** | |

### Grade Scale
- A: 162-180 points (90%+)
- B: 144-161 points (80-89%)
- C: 126-143 points (70-79%)
- D: 108-125 points (60-69%)
- F: Below 108 points

---

## Submission Guidelines

1. Create a branch named `training-frontend/[your-name]`
2. Commit each assignment separately
3. Use meaningful commit messages
4. Create pull request when complete

### Commit Message Format
```
Assignment X: [Brief description]

- Components created
- Features implemented
- Any issues encountered
```

### Code Quality Checklist

Before submitting, ensure:
- [ ] No console errors
- [ ] No ESLint warnings
- [ ] Components have proper names
- [ ] Props have type definitions
- [ ] Events use kebab-case
- [ ] Vuex mutations are all caps
- [ ] Proper loading states
- [ ] Error handling implemented

---

## Resources

- Vue.js 2 Documentation: https://v2.vuejs.org/
- Vuetify 2 Documentation: https://v2.vuetifyjs.com/
- Vuex Documentation: https://vuex.vuejs.org/
- Vue DevTools Guide: https://devtools.vuejs.org/
- Project existing components for reference
