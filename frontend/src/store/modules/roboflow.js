import axios from "axios"
//import utils from "../../helper/utils"

const state = {

}

const mutations = {

}

const getters = {

}

const actions = {

    // アノテーションデータのアップロード
    // upload annotations

    uploadAnnotation: (context, data) => {
        return new Promise((resolve, reject) => {
            let annotation_ids  = data.map(function (value) {
                // idの一覧を取得
                return value;
            });
            annotation_ids.reverse()
            const url = `/api/roboflow/annotation/?id=${annotation_ids}`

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


}

export default {
    state,
    getters,
    mutations,
    actions
}