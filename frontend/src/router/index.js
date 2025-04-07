import Vue from 'vue'
import VueRouter from 'vue-router'
import LoginView from '../views/LoginView'
import AIModelsView from '../views/AIModelsView'
import UsersView from '../views/UsersView'
import SettingsView from '../views/SettingsView'
import AIModelDetailView from '../views/AIModelDetailView'
import BuildingsView from '../views/BuildingsView'
import BuildingDetailView from '../views/BuildingDetailView'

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
        path:'/buildings',
        name: 'buildings',
        component: BuildingsView,
    },
    {
        path:'/building',
        name: 'building',
        component: BuildingDetailView,
    },
    {
        path:'/users',
        name: 'users',
        component: UsersView
    },
    {
        path:'/settings',
        name: 'settings',
        component: SettingsView,
    },
]

const router = new VueRouter({
    mode: 'hash',
    base: process.env.BASE_URL,
    routes
})

export default router
