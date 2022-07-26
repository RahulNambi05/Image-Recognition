import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import vuetify from './plugins/vuetify'
import axiosSetup from './helper/axios'

Vue.config.productionTip = false
Vue.config.devtools = true;

axiosSetup();

new Vue({
    router,
    store,
    vuetify,
    render: h => h(App)
}).$mount('#app')
