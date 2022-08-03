import axios from "axios"

const state = {
    // アノテーション
    // annotations
    annotations: {},
}

const mutations = {
    // アノテーション情報のstateへの設定
    // save predictions to state
    setAnnotations: function(state, payload) {
        state.annotations = payload
    },
}

const getters = {
    annotations: (state) => state.annotations,
}

const actions = {

    // アノテーション一覧取得
    // get annotation list
    fetchAnnotations: ({commit}, model_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations/?model_id=${model_id}`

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

    // アノテーションの生成
    // create annotation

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

    createAnnotation: (context, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations/`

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

    // アノテーションの更新
    // update annotation
    updateAnnotation: (context, annotation_id, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations/${annotation_id}/`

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

    // アノテーションの削除
    // delete annotation
    deleteAnnotation: (context, annotation_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations/${annotation_id}/`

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