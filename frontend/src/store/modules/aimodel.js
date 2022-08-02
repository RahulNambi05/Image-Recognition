import axios from "axios"

const state = {
    // AIモデル一覧
    // ai models
    // GET: /api/aimodels
    aimodels : {},
    // アノテーション
    // annotations
    annotations: {},
    // 推論結果
    // predictions
    predictions: {},
}

const mutations = {
    setAiModels: function(state, payload) {
        state.aimodels = payload
    },
    setPredictions: function(state, payload) {
        state.predictions = payload
    },
    setAnnotations: function(state, payload) {
        state.annotations = payload
    }
}

const getters = {
    aimodels: (state) => state.aimodels,
    predictions: (state) => state.predictions,
    annotations: (state) => state.annotations,
}

const actions = {

    // AIモデル一覧取得
    // get ai model list
    fetchAiModels: ({commit}) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodels`

            axios.get(url)
                .then(res => {
                    commit('setAiModels', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // 推論結果一覧取得
    // get prediction list
    fetchPredictions: ({commit}, model_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions?model_id=${model_id}`

            axios.get(url)
                .then(res => {
                    commit('setPredictions', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // アノテーション一覧取得
    // get annotation list
    fetchAnnotations: ({commit}, model_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations?model_id=${model_id}`

            axios.get(url)
                .then(res => {
                    commit('setAnnotations', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },
}

export default {
    state,
    getters,
    mutations,
    actions
}