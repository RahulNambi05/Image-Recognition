import Login from '@/views/Login.vue'
import Users from '@/views/Users.vue'
import Contracts from '@/views/Contracts.vue'
import AIModels from '@/views/AIModels.vue'
import Predictions from '@/views/Predictions.vue'
import Annotations from '@/views/Annotations.vue'
import Classes from '@/views/Classes.vue'

const routes = [
    // login
    {
        path: '/login',
        name: 'login',
        component: Login
    },
    // User list
    {
        path: '/users',
        name: 'users',
        component: Users
    },
    // Contracts list
    {
        path: '/contracts',
        name: 'contracts',
        component: Contracts
    },
    // AI model list
    {
        path: '/aimodels',
        name: 'aimodels',
        component: AIModels
    },
    // Predict liset
    {
        path: '/predictions',
        name: 'predictions',
        component: Predictions
    },
    // Annotation list
    {
        path: '/annotations',
        name: 'annotations',
        component: Annotations
    },
    // Class list
    {
        path: '/classes',
        name: 'classes',
        component: Classes
    },
]

export default routes
