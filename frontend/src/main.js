import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import vuetify from './plugins/vuetify'
import axiosSetup from './helper/axios'
import VueI18n from 'vue-i18n'
import messages from './languages'
import FieldRequireChipView from './components/FieldRequireChipView'
import OverlayView from "./components/OverlayView"
import Utils from './helper/utils'

Vue.config.productionTip = false
Vue.config.devtools = true;

// global variables
Vue.prototype.$dataTableItemsPerPage = Utils.DATA_TABLE_ITEMS

// setup axios
axiosSetup();

// setup localization
Vue.use(VueI18n)
const i18n = new VueI18n({
    locale: 'ja',
    fallbackLocale: 'ja',
    messages,
});

Vue.i18n = i18n;

Vue.component('FieldRequireChipView', FieldRequireChipView);
Vue.component('OverlayView', OverlayView);

const utils = {
    install () {
        Vue.prototype.$Utils = Utils
    }
}
Vue.use(utils)

new Vue({
    router,
    store,
    vuetify,
    i18n,
    render: h => h(App)
}).$mount('#app')
