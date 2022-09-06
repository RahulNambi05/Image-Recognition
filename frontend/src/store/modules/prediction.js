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
    // 推論情報をstateから削除する
    // remove ai model from state
    deletePrediciton: function(state, prediction_id) {
        var copied = Array.from(state.predictions.results)
        const index = copied.findIndex(prediction => prediction.id == prediction_id)
        if (typeof index !== 'undefined') {
            // 要素削除
            // delete object
            copied.splice(index, 1)
            state.predictions.results = copied
        }
    },
}

const getters = {
    predictions: (state) => state.predictions,
}

const actions = {

    // 推論結果一覧取得
    // get prediction list
    fetchPredictions: ({commit}, data) => {
        return new Promise((resolve, reject) => {

            var url = `/api/predictions/`

            var query  = ''
            var paramCount = 0
            Object.keys(data).forEach(function(key){
                if (data[key] != '') {
                    if (paramCount == 0) {
                        query = `${key}=${data[key]}`
                    }
                    else {
                        query += `&${key}=${data[key]}`
                    }
                    paramCount += 1
                }
            })
            url = `${url}?${query}`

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

    createPrediction: (context, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            // formデータ生成
            const formData = new FormData()
            formData.append('file_name', data.file_name)
            formData.append('prediction', data.prediction)
            formData.append('ai_model', data.ai_model)
            formData.append('image', data.image, 'prediction.png')

            axios.post(url, formData, config)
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

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            // formデータ生成
            const formData = new FormData()
            formData.append('file_name', data.file_name)
            formData.append('prediction', data.prediction)
            formData.append('ai_model', data.ai_model)
            formData.append('image', data.image, 'prediction.png')

            axios.put(url, formData, config)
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
    deletePrediction: ({commit}, prediction_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/${prediction_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deletePrediciton', prediction_id)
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