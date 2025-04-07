import Vue from 'vue'
import Vuex from 'vuex'
import account from './modules/account'
import aimodel from './modules/aimodel'
import prediction from './modules/prediction'
import annotation from './modules/annotation'
import log from './modules/log'
import createPersistedState from 'vuex-persistedstate'
import roboflow from './modules/roboflow'
import building from './modules/building'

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
        aimodel,
        prediction,
        annotation,
        log,
        roboflow,
        building,
    }
})
