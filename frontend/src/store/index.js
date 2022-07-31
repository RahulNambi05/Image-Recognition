import Vue from 'vue'
import Vuex from 'vuex'
import account from './modules/account'
import aimodel from './modules/aimodel'
import createPersistedState from 'vuex-persistedstate'

Vue.use(Vuex)

export default new Vuex.Store({
    plugins: [createPersistedState()],
    state: {
    },
    getters: {
    },
    mutations: {
    },
    actions: { 
    },
    modules: {
        account,
        aimodel
    }
})
