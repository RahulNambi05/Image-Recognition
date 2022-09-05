import axios from "axios"
import dayjs from 'dayjs'
import 'dayjs/locale/ja';
const state = {
    logs: {},
}

const mutations = {
    // ログ情報をstateに保持
    // save logs
    setLogs: function(state, payload) {
        state.logs = payload
    },
    // ログ情報をstateに追加する
    // add log to state
    addLog: function(state, created_log) {
        var copied = Array.from(state.logs.results)
        // 先頭に追加
        // add first
        copied.unshift(created_log)
        state.logs.results = copied
        state.logs.count += 1
    },
    // ログ情報をstateから削除する
    // remove logs from state
    deleteLog: function(state, log_ids) {
        var copied = Array.from(state.logs.results)
        log_ids.forEach(function(id) {
            let index = copied.findIndex(log => log.id == id)
            if (index >= 0) {
                // 要素削除
                // delete object
                copied.splice(index, 1)
            }
          });
        state.logs.results = copied
        state.logs.count -= log_ids.length
    },
}

const getters = {
    logs: (state) => state.logs,
}

const actions = {
    // ログ情報の取得
    // get log data
    fetchLogs: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            let url = `/api/logs/`
            let query = '';
            let symbol = '';
            if (1 < Object.keys(data).length) {
                symbol = '&';
            }

            if ('page' in data) {
                query = `page=${data.page}`;
            }
            if ('search' in data) {
                if (data.search != '') {
                    query += symbol + `search=${data.search}`;
                }
            }
            url = `${url}?${query}`;
            console.log(url);
            axios.get(url)
                .then(res => {
                    commit('setLogs', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },
    // ログ情報の登録
    /*
        data = {
            date: "YYYY-MM-DD HH:MM:SS",
            company_name: "システムズナカシマ",
            user_name: "中島 太郎",
            type: 0,
            function: "利用者",
            detail: "中島 花子",
        }
        type: 1:追加, 2:編集, 3:削除
    */
    createLog: (commit, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/logs/`
            dayjs.locale('ja');
            let company_name = "";
            if (data.user.company_name) {
                company_name = data.user.company_name;
            }
            else {
                company_name = "システムズナカシマ";
            }
            const logData = {
              date: dayjs(),
              user_name: data.user.last_name + data.user.first_name,
              company_name: company_name,
              type: data.type,
              function: data.function,
              detail: data.detail,
            };

            axios.post(url, logData)
                .then(res => {
                    //commit('addLog', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },
    // ログ情報の削除
    deleteLog: ({commit}, log_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/logs/${log_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteLog', log_id)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ログ情報の削除
    deleteLogs: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            let log_ids  = data.map(function (value) {
                // idの一覧を取得
                return value.id;
            });
            log_ids.reverse()
            const url = `/api/logs/${log_ids}`

            axios.delete(url)
                .then(res => {
                    commit('deleteLog', log_ids)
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