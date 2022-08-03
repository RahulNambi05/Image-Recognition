import axios from "axios"

const state = {
    // 推論結果
    // predictions
    predictions: {},
}

const mutations = {
    // 推論情報のstateへの設定
    // save predictions to state
    setPredictions: function(state, payload) {
        state.predictions = payload
    },
}

const getters = {
    predictions: (state) => state.predictions,
}

const actions = {

    // 推論結果一覧取得
    // get prediction list
    fetchPredictions: ({commit}, model_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/?model_id=${model_id}`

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

    // 推論の生成
    // create prediction
    
    /* data サンプル
    
        data = {
            ai_model": "780883b1-2fe7-4ed6-9726-f4b2a512a8a1",
            file_name": "〇〇物件",
            annotation": [
                {
                    "x": 259,
                    "y": 73,
                    "width": 14,
                    "height": 24,
                    "class": "dog"
                },
                {
                    "x": 233,
                    "y": 222.5,
                    "width": 32,
                    "height": 17,
                    "class": "car"
                }
            ],
            rf_uploaded": false,
            image": [画像ファイル],
        }
    
    */

    createAiModel: (context, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/`

            axios.post(url, data)
                .then(res => {
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // 推論の更新
    // update prediction
    updatePrediction: (context, prediction_id, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/${prediction_id}/`

            axios.put(url, data)
                .then(res => {
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // 推論の削除
    // delete prediction
    deletePrediction: (context, prediction_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/${prediction_id}/`

            axios.delete(url)
                .then(res => {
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