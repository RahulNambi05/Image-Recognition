import axios from "axios"
import _ from "lodash"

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
    // アノテーション情報のresultsをstateへの設定
    // save predictions to state
    setAnnotationsResults: function(state, payload) {
        state.annotations.results = payload
    },
    // アノテーション情報をstateから削除する
    // remove ai model from state
    deleteAnnotation: function(state, annotation_ids) {
        var copied = Array.from(state.annotations.results)
        annotation_ids.forEach(function(id) {
            let index = copied.findIndex(annotation => annotation.id == id)
            if (index >= 0) {
                // 要素削除
                // delete object
                copied.splice(index, 1)
            }
          });
        state.annotations.results = copied
        state.annotations.count -= annotation_ids.length
    },
    // アノテーションをstateに追加する
    addAnnotation: function(state, created_annotation) {
        var copied = _.cloneDeep(state.annotations.results)
        copied.unshift(created_annotation)
        state.annotations.results = copied
        state.annotations.count += 1
    },
    // アノテーション情報の更新
    updateAnnotation: function(state, updated_annotation) {
        var copied = Array.from(state.annotations.results)
        const index = copied.findIndex(annotation => annotation.id == updated_annotation.id)
        if (index >= 0) {
            copied[index] = updated_annotation
            state.annotations.results = copied
        }
    },
}

const getters = {
    annotations: (state) => state.annotations,
}

const actions = {

    // アノテーション更新
    setAnnotationsResults: ({commit}, annotations) => {
        commit('setAnnotationsResults', annotations)
    },

    // アノテーション一覧取得
    // get annotation list
    fetchAnnotations: ({commit}, data) => {
        return new Promise((resolve, reject) => {

            var url = `/api/annotations/`

            var query  = ''
            if ('model_id' in data) {
                query = `model_id=${data.model_id}`
            }
            if ('page' in data) {
                if (query.length > 0) {
                    query = query + '&'
                }
                query = query + `page=${data.page}`
            }

            url = `${url}?${query}`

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

    createAnnotation: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            // formデータ生成
            const formData = new FormData()
            formData.append('annotation', data.annotation)
            formData.append('ai_model', data.ai_model)
            
            if ('file_name' in data) {
                formData.append('file_name', data.file_name)
                formData.append('image', data.image, 'annotation.png')
            }

            axios.post(url, formData, config)
                .then(res => {
                    commit('addAnnotation', res.data)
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
    updateAnnotation: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations/${data.id}/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            // formデータ生成
            const formData = new FormData()
            formData.append('annotation', data.data.annotation)
            formData.append('ai_model', data.data.ai_model)

            if ('file_name' in data.data) {
                formData.append('file_name', data.data.file_name)
                formData.append('image', data.data.image, 'annotation.png')
            }

            axios.put(url, formData, config)
                .then(res => {
                    commit('updateAnnotation', res.data)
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
    deleteAnnotation: ({commit}, annotation_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/annotations/${annotation_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteAnnotation', [annotation_id])
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // アノテーションの削除
    deleteAnnotations: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            let annotation_ids  = data
            annotation_ids.reverse()
            const url = `/api/logs/${annotation_ids}`

            axios.delete(url)
                .then(res => {
                    commit('deleteAnnotation', annotation_ids)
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