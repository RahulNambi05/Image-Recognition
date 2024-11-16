import axios from "axios"
import utils from "../../helper/utils"
import _ from "lodash"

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
            state.predictions.count -= 1
        }
    },


    // 推論履歴をstateに追加する
    addPrediction: function(state, created_prediction) {
        var copied = _.cloneDeep(state.predictions.results)
        copied.unshift(created_prediction)
        state.predictions.results = copied
        state.predictions.count += 1
    },


    // 推論情報の更新
    updatePrediciton: function(state, updated_prediction) {
        var copied = Array.from(state.predictions.results)
        const index = copied.findIndex(prediction => prediction.id == updated_prediction.id)
        if (index >= 0) {
            copied[index] = updated_prediction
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
            url = utils.createApiUrl(url, data)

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

    createPrediction: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            // formデータ生成
            const formData = new FormData()
            formData.append('prediction', data.prediction)
            formData.append('ai_model', data.ai_model)
            formData.append('building', data.building)

            if ('file_name' in data) {
                formData.append('file_name', data.file_name)
                formData.append('image', data.image, 'prediction.png')
            }

            axios.post(url, formData, config)
                .then(res => {
                    commit('addPrediction', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    createPredictionBulk: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/bulk`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }
            let postData = new FormData()
            let postDataArray = []
            data.map((prediction, index) => {
                // formデータ生成
                const formData = new FormData()
                formData.append('ai_model', prediction.ai_model)
                formData.append('building', prediction.building)
                if ('file_name' in prediction) {
                    formData.append('file_name', prediction.file_name)
                    postData.append(`image${index}`, prediction.image, 'prediction.png')
                }
                postData.append(index, JSON.stringify(prediction))
                postDataArray.push(formData)
            })

            axios.post(url, postData, config)
                .then(res => {
                    commit('addPrediction', res.data)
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
    updatePrediction: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/${data.id}/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            // formデータ生成
            const formData = new FormData()
            formData.append('prediction', data.data.prediction)
            formData.append('ai_model', data.data.ai_model)
            formData.append('building', data.data.building)

            if ('file_name' in data.data) {
                formData.append('file_name', data.data.file_name)
                formData.append('image', data.data.image, 'prediction.png')
            }

            axios.put(url, formData, config)
                .then(res => {
                    commit('updatePrediciton', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    updatePredictionBulk: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/predictions/bulk`

           let postData = []
            data.forEach(prediction =>{
                let saveData = {}
                saveData.id = prediction.id
                saveData.building = prediction.building
                postData.push(saveData)
            })
            axios.put(url, postData)
                .then(res => {
                    commit('updatePrediciton', res.data)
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