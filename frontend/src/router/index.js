import Vue from 'vue'
import VueRouter from 'vue-router'
//import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView'
import AIModelsView from '../views/AIModelsView'
import UsersView from '../views/UsersView'
import ContractsView from '../views/ContractsView'
import AIModelDetailView from '../views/AIModelDetailView'


Vue.use(VueRouter)

const routes = [
    {
        path: '/',
        name: 'login',
        component: LoginView
    },
    {
        path:'/aimodels',
        name: 'aimodels',
        component: AIModelsView
    },
    {
        path:'/aimodel',
        name: 'aimodel',
        component: AIModelDetailView
    },
    {
        path:'/users',
        name: 'users',
        component: UsersView
    },
    {
        path:'/contracts',
        name: 'contracts',
        component: ContractsView
    },
    {
        path: '/about',
        name: 'about',
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import(/* webpackChunkName: "about" */ '../views/AboutView.vue')
    }
]

const router = new VueRouter({
    mode: 'history',
    base: process.env.BASE_URL,
    routes
})

export default router
