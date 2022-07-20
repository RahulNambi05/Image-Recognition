import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import store from './store'
import routes from './router'
import axios from 'axios'
import VueAxios from 'vue-axios'

const router = createRouter({
    history: createWebHashHistory(),
    routes, // short for `routes: routes`
  })

const app = createApp(App)

app.use(store)
app.use(router)

app.use(axios)
app.use(VueAxios)

app.mount('#app')
