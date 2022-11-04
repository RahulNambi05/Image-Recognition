import axios from "axios"
import _ from "lodash"
import utils from "../../helper/utils"

const state = {
    // AIモデル一覧
    // ai models
    // GET: /api/aimodels
    aimodels : {},
    // クラスペア
    // class pairs
    classpairs: {},
    // お気に入りAIモデル
    favorite_aimodels: {},
    // 選択されたAIモデル
    selected_aimodel: {}
}

const mutations = {
    // AIモデル情報のstateへの設定
    // save ai models data to state
    setAiModels: function(state, payload) {
        state.aimodels = payload
    },
    // クラスペア情報のstateへの設定
    // save class pair to state
    setClasspairs: function(state, payload) {
        state.classpairs = payload
    },
    // お気に入りAIモデルのstateへ設定.
    // save favorite ai models to state
    setFavoriteAiModels: function(state, payload) {
        state.favorite_aimodels = payload
    },
    // 選択されたAIモデル情報をstateへ設定
    // set selected ai model to state
    setSelectedAiModel: function(state, payload) {
        state.selected_aimodel = payload
    },

    // AIモデル情報をstateに追加する
    // add ai model to state
    addAiModel: function(state, created_aimodel) {
        var copied = _.cloneDeep(state.aimodels.results)
        // 先頭に追加
        // add first
        copied.unshift(created_aimodel)
        state.aimodels.results = copied
        state.aimodels.count += 1
    },
    // AIモデル情報をstateから削除する
    // remove ai model from state
    deleteAiModel: function(state, model_id) {
        var copied = _.cloneDeep(state.aimodels.results)
        const index = copied.findIndex(aimodel => aimodel.id == model_id)
        if (index >= 0) {
            // 要素削除
            // delete object
            copied.splice(index, 1)
            state.aimodels.results = copied
            state.aimodels.count -= 1
        }
    },
    // AIモデル情報を更新する
    updateAiModel: function(state, updated_aimodel) {
        var copied = _.cloneDeep(state.aimodels.results)
        const index = copied.findIndex(aimodel => aimodel.id == updated_aimodel.id)
        if (index >= 0) {
            // 要素更新
            copied[index] = updated_aimodel
            state.aimodels.results = copied
        }
    },


    // AIモデル情報を追加する
    addFavoriteAiModel: function(state, favorite_aimodel) {
        var copied = _.cloneDeep(state.favorite_aimodels.results)
        copied.push(favorite_aimodel)
        state.favorite_aimodels.results = copied
    },
    // お気に入り情報を更新する
    updateFavoriteAiModel: function(state, favorite_aimodel) {
        var copied = _.cloneDeep(state.favorite_aimodels.results)
        const index = copied.findIndex(favorite => favorite.id == favorite_aimodel.id)
        if (index >= 0) {
            // 要素更新
            copied[index] = favorite_aimodel
            state.favorite_aimodels.results = copied
        }
    },

    // AIモデルクラス情報をstateに追加する
    // add ai model class to state
    addAiModelClass: function(state, aimodel_class) {
        var copied = _.cloneDeep(state.aimodels.results)

        const index = copied.findIndex(aimodel => aimodel.id == aimodel_class.ai_model)
        if (index >= 0) {
            copied[index].classes.unshift(aimodel_class)
            state.aimodels.results = copied
        }
    },

    // AIモデルクラス情報をstateに追加する
    // add ai model class to state
    addAiModelClassBulk: function(state, aimodel_classes) {
        let copied = _.cloneDeep(state.aimodels.results)

        const index = copied.findIndex(aimodel => aimodel.id == aimodel_classes[0].ai_model)
        if (index >= 0) {
            copied[index].classes = copied[index].classes.concat(aimodel_classes)
            state.aimodels.results = copied
        }
    },

    // AIモデルファイル情報のstateを更新する
    // update ai model class
    updateAiModelClass: function(state, aimodel_class) {
        // AIモデル分ループする
        for (let index in state.aimodels.results) {
            // AIモデルファイルIDで検索
            const find_index = state.aimodels.results[index].classes.findIndex(c => c.id == aimodel_class.id)
            if (find_index >= 0) {
                // 配列更新
                state.aimodels.results[index].classes[find_index] = aimodel_class
                break
            }
        }
    },
    // AIモデルクラス情報をstateから削除する
    // remove ai model class from state
    deleteAiModelClass: function(state, aimodelclass_id) {
        // AIモデル分ループする
        for (let index in state.aimodels.results) {
            // AIモデルファイルIDで検索
            const find_index = state.aimodels.results[index].classes.findIndex(c => c.id == aimodelclass_id)
            if (find_index >= 0) {
                // 配列から削除
                state.aimodels.results[index].classes.splice(find_index, 1)
                break
            }
        }
    },


    // AIモデルクラスペアをstateに追加する
    // add ai model class pair to state
    addAiModelClassPair: function(state, class_pair) {
        var copied = _.cloneDeep(state.classpairs.results)
        copied.push(class_pair)
        state.classpairs.results = copied
    },
    // AIモデルクラスペア情報のstateを更新する
    // update ai model class pair
    updateAiModelClassPair: function(state, updated_class_pair) {
        var copied = _.cloneDeep(state.classpairs.results)
        const index = copied.findIndex(class_pair => class_pair.id == updated_class_pair.id)
        if (index >= 0) {
            // 要素更新
            copied[index] = updated_class_pair
            state.classpairs.results = copied
        }
    },
    // AIモデルクラスペア情報をstateから削除する
    // remove ai model class pair from state
    deleteAiModelClassPair: function(state, class_pair_id) {
        var copied = _.cloneDeep(state.classpairs.results)
        const index = copied.findIndex(class_pair => class_pair.id == class_pair_id)
        if (index >= 0) {
            // 要素削除
            // delete object
            copied.splice(index, 1)
            state.classpairs.results = copied
        }
    },

    // AIモデルクラス情報をstateに追加する
    // add ai model class to state
    addAiModelClassPairsBulk: function(state, class_pairs) {
        let copied = _.cloneDeep(state.classpairs.results)
        state.classpairs.results = copied.concat(class_pairs)
    },

    // AIモデルファイル情報をstateに追加する
    // add ai model file to state
    addAiModelFile: function(state, aimodel_file) {
        var copied = _.cloneDeep(state.aimodels.results)

        const index = copied.findIndex(aimodel => aimodel.id == aimodel_file.ai_model)
        if (index >= 0) {
            copied[index].model_files.unshift(aimodel_file)
            state.aimodels.results = copied
        }
    },
    // AIモデルファイル情報のstateを更新する
    // update ai model file
    updateAiModelFile: function(state, aimodelfile) {
        // AIモデル分ループする
        for (let index in state.aimodels.results) {
            // AIモデルファイルIDで検索
            const find_index = state.aimodels.results[index].model_files.findIndex(model_file => model_file.id == aimodelfile.id)
            if (find_index >= 0) {
                // 配列更新
                state.aimodels.results[index].model_files[find_index] = aimodelfile
                break
            }
        }
    },
    // AIモデルファイル情報をstateから削除する
    // remove ai model file from state
    deleteAiModelFile: function(state, aimodelfile_id) {
        // AIモデル分ループする
        for (let index in state.aimodels.results) {
            // AIモデルファイルIDで検索
            const find_index = state.aimodels.results[index].model_files.findIndex(model_file => model_file.id == aimodelfile_id)
            if (find_index >= 0) {
                // 配列から削除
                state.aimodels.results[index].model_files.splice(find_index, 1)
                break
            }
        }
    },
}

const getters = {
    aimodels: (state) => state.aimodels,
    classpairs: (state) => state.classpairs,
    favorite_aimodels: (state) => state.favorite_aimodels,
    selected_aimodel: (state) => state.selected_aimodel,
}

const actions = {

    // 選択されたAIモデルをstateに設定する
    // set selected ai model to state
    setSelectedAiModel: ({commit}, aimodel) => {
        commit('setSelectedAiModel', aimodel)
    },

    // 選択されたAIモデルをstateに設定する
    // set selected ai model to state
    reloadSelectedAiModel: ({state, commit}, aimodel_id) => {
        const index = state.aimodels.results.findIndex(aimodel => aimodel.id == aimodel_id)
        if (index >= 0) {
            let selected_aimodel =  Object.assign({}, state.aimodels.results[index])
            // クラスをアルファベットでソート
            selected_aimodel.classes.sort((a, b) => a.name.localeCompare(b.name))
            commit('setSelectedAiModel', selected_aimodel)
        }
    },


    // AIモデル一覧取得
    // get ai model list
    fetchAiModels: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            let url = `/api/aimodels/`
            url = utils.createApiUrl(url, data)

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

    /**
     * モデルIDからAIモデルを取得
     * get ai model from model id
     * @param {*} commit
     * @param {uuid} model_id モデルUUID
     * @returns
     */
    fetchAiModel: ({commit}, model_id) => {
        return new Promise((resolve, reject) => {
            let url = `/api/aimodels/${model_id}/`

            axios.get(url)
                .then(res => {
                    commit('setSelectedAiModel', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // AIモデルの生成
    // create ai model
    /*
        data = {
            contract: "3f07bf82-2b6e-4988-b722-3ae0b090d784",
            name: "モデル名",
            overview: "〇〇を認識する",
            image_tiling: true,
            tile_width: 416,
            tile_height: 416,
            rf_workspace_name: "",
            rf_project_name: "",
        }
     */
    createAiModel: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodels/`

            axios.post(url, data)
                .then(res => {
                    commit('addAiModel', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルの更新
    // update ai model

    /* dataサンプル

        data = {
            contract: "3f07bf82-2b6e-4988-b722-3ae0b090d784",
            name: "モデル名",
            overview: "〇〇を認識する",
            image_tiling: true,
            tile_width: 416,
            tile_height: 416,
            rf_workspace_name: "",
            rf_project_name: "",
        }
     */
    updateAiModel: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodels/${data.model_id}/`

            axios.put(url, data.data)
                .then(res => {
                    commit('updateAiModel', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルの削除
    // delete ai model
    deleteAiModel: ({commit}, model_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodels/${model_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteAiModel', model_id)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // AIモデルクラスの生成
    // create ai model class

    /* dataサンプル

        data = {
            ai_model": "5b3d84d2-013a-4e16-8ccb-9ba4db18703d",
            name: "dog",
            common_name: "犬",
            color: "#FF000000",
            remarks1: "",
            remarks2: "",
        }
    */
    createAiModelClass: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelclasses/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            axios.post(url, data, config)
                .then(res => {
                    commit('addAiModelClass', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルクラスの生成
    // create ai model class
    createAiModelClassBulk: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelclasses/bulk`
            axios.post(url, data)
                .then(res => {
                    commit('addAiModelClassBulk', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルクラスの更新
    // update ai model class
    updateAiModelClass: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelclasses/${data.class_id}/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }
            axios.put(url, data.data, config)
                .then(res => {
                    commit('updateAiModelClass', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルクラスの削除
    // delete ai model class
    deleteAiModelClass: ({commit}, class_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelclasses/${class_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteAiModelClass', class_id)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },


    // AIモデルクラスペア取得
    fetchAiModelClassPair: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            
            var url = `/api/classpairs/`
            url = utils.createApiUrl(url, data)

            axios.get(url)
                .then(res => {
                    data["page_size"] = res.data.count
                    
                    url = `/api/classpairs/`
                    url = utils.createApiUrl(url, data)
                    
                    axios.get(url)
                        .then(res => {                            
                            commit('setClasspairs', res.data)
                            resolve(res)
                        })
                        .catch(err => {
                            console.log(err)
                            reject(err)
                        })
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルクラスペア取得
    fetchAiModelClassPairPerPageNoStore: (state, data) => {
        return new Promise((resolve, reject) => {
            
            var url = `/api/classpairs/`
            url = utils.createApiUrl(url, data)

            axios.get(url)
                .then(res => {
                    resolve(res.data)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },
    // AIモデルクラスペアの生成
    // create ai model class

    /* dataサンプル

        data ={
            main_class: "d1858296-a052-46d7-9ae5-ebf1d3f261f1",
            set_class: "454808b1-38cd-421e-999a-d6399834789a",
            remarks: "",
            thresh_min: 10,
            thresh_max: 50,
        }

        main_class: 基準となるモデルクラスID
        set_class: 対象となるモデルクラスID
    */
    createAiModelClassPair: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/classpairs/`

            axios.post(url, data)
                .then(res => {
                    commit('addAiModelClassPair', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルクラスペアの更新
    // update ai model class pair
    updateAiModelClassPair: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/classpairs/${data.class_pair_id}/`

            axios.put(url, data.data)
                .then(res => {
                    commit('updateAiModelClassPair', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルクラスペアの削除
    // delete ai model class pair
    deleteAiModelClassPair: ({commit}, classpair_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/classpairs/${classpair_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteAiModelClassPair', classpair_id)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // AIモデルクラスの生成
    // create ai model class
    createAiModelClassPairBulk: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelclasspairs/bulk`
            axios.post(url, data)
                .then(res => {
                    commit('addAiModelClassPairsBulk', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },


    // AIモデルファイルの生成
    // create ai model file

    /* dataサンプル

        data = {
            is_active: true,
            ai_model: "780883b1-2fe7-4ed6-9726-f4b2a512a8a1",
            file_name: "yolov5m.pt",
            weight_file: [ファイルオブジェクト],
        }
    */

    createAiModelFile: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelfiles/`

            let config = {
                headers: {
                    'content-type': 'multipart/form-data'
                }
            }

            axios.post(url, data, config)
                .then(res => {
                    commit('addAiModelFile', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルファイルの更新
    // update ai model file
    updateAiModelFile: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelfiles/${data.model_file_id}/`

            axios.put(url, data.data)
                .then(res => {
                    commit('updateAiModelFile', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // AIモデルファイルの削除
    // delete ai model file
    deleteAiModelFile: ({commit}, model_file_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/aimodelfiles/${model_file_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteAiModelFile', model_file_id)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // お気に入りAIモデルの生成
    // create favorite ai model

    /* datasサンプル

        data = {
            id": "edab3e34-c289-4a4c-82be-1f3e1911ffb8",
            ai_model": "780883b1-2fe7-4ed6-9726-f4b2a512a8a1",
            is_favorite": True,
        }

        is_favorite: True：お気に入り、False：お気に入りでない
    */
    createFavoriteAiModel: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/favoriteaimodels/`

            axios.post(url, data)
                .then(res => {
                    commit('addFavoriteAiModel', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // お気に入りAIモデルの更新
    // update favorite ai model
    updateFavoriteAiModel: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/favoriteaimodels/${data.favorite_id}/`

            axios.put(url, data.data)
                .then(res => {
                    commit('updateFavoriteAiModel', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // お気に入りAIモデルの削除
    // delete favorite ai model
    deleteFavoriteAiModel: (context, favorite_aimodel_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/favoriteaimodels/${favorite_aimodel_id}/`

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

    // お気に入りAIモデル一覧取得
    // get favorite ai model list
    fetchFavoriteAiModels: ({commit}) => {
        return new Promise((resolve, reject) => {
            const url = `/api/favoriteaimodels/`

            axios.get(url)
                .then(res => {
                    commit('setFavoriteAiModels', res.data)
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