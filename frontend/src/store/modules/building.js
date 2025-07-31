import axios from "axios"
import utils from "../../helper/utils"
import _ from "lodash"

const state = {
    // 物件
    // buildings
    buildings: {},
    selected_building: {}
}

const mutations = {
    // 物件情報のstateへの設定
    // save buildings to state
    setBuildings: function(state, payload) {
        state.buildings = payload
    },

    // 選択された物件情報をstateへ設定
    // set selected building to state
    setSelectedBuilding: function(state, payload) {
        state.selected_building = payload
    },

    // 物件情報をstateから削除する
    // remove building from state
    deleteBuilding: function(state, building_id) {
        var copied = Array.from(state.buildings.results)
        const index = copied.findIndex(building => building.id == building_id)
        if (typeof index !== 'undefined') {
            // 要素削除
            // delete object
            copied.splice(index, 1)
            state.buildings.results = copied
            state.buildings.count -= 1
        }
    },

    // 物件をstateに追加する
    addBuilding: function(state, created_building) {
        var copied = _.cloneDeep(state.buildings.results)
        copied.unshift(created_building)
        state.buildings.results = copied
        state.buildings.count += 1
    },

    // 物件情報の更新
    updateBuilding: function(state, updated_building) {
        var copied = Array.from(state.buildings.results)
        const index = copied.findIndex(building => building.id == updated_building.id)
        if (index >= 0) {
            copied[index] = updated_building
            state.buildings.results = copied
        }
    },
}

const getters = {
    buildings: (state) => state.buildings,
}

const actions = {
    // 選択された物件をstateに設定する
    // set selected building to state
    setSelectedBuilding: ({commit}, building) => {
        commit('setSelectedBuilding', building)
    },

    /**
     * 物件IDから物件を取得
     * get buildingl from building id
     * @param {*} commit
     * @param {uuid} building_id 物件のUUID
     * @returns
     */
    fetchBuilding: ({commit}, building_id) => {
        return new Promise((resolve, reject) => {
            let url = `/api/buildings/${building_id}/`

            axios.get(url)
                .then(res => {
                    commit('setSelectedBuilding', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // 物件一覧取得
    // get building list
    fetchBuildings: ({commit}, data) => {
        return new Promise((resolve, reject) => {

            var url = `/api/buildings/`
            url = utils.createApiUrl(url, data)

            axios.get(url)
                .then(res => {
                    commit('setBuildings', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // 物件の生成
    // create building
    createBuilding: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/buildings/`

            axios.post(url, data)
                .then(res => {
                    commit('addBuilding', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // 物件の更新
    // update building
    updateBuilding: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/buildings/${data.id}/`

            axios.put(url, data)
                .then(res => {
                    commit('updateBuilding', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
            })
    },

    // 物件の削除
    // delete building
    deleteBuilding: ({commit}, building_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/buildings/${building_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteBuilding', building_id)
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