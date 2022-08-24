import axios from "axios"

const state = {
    accessToken: '',
    refreshToken: '',
    loggedInUser: {},
    isAuthenticated: false,
    contracts: {},
    users: {}
}

const mutations = {
    // アクセストークンをstateに保持
    // save access token to state
    setAccessToken: function(state, accessToken) {
        state.accessToken = accessToken;
    },
    // リフレッシュトークンをstateに保持
    // save refresh token to state
    setRefreshToken: function(state, refreshToken) {
        state.refreshToken = refreshToken;
    },
    // ログイン時にユーザー情報をstateに保持
    // save user info when logged in
    setLoggedInUser: function(state, payload) {
        state.loggedInUser = payload;
        state.isAuthenticated = true;
    },
    // 契約情報をstateに保持
    // is_superuserは全ての契約、それ以外はアカウントに紐づく契約のみ
    // save contract, if super user, get all contract,
    // while othere users, get only loggined user's contract
    setContracts: function(state, payload) {
        state.contracts = payload
    },
    // 契約情報をstateに追加する
    // add contract to state
    addContract: function(state, created_contract) {
        var copied = Array.from(state.contracts.results)
        // 先頭に追加
        // add first
        copied.unshift(created_contract)
        state.contracts.results = copied
        state.contracts.count += 1
    },
    // 契約情報をstateから削除する
    // remove contract from state
    deleteContract: function(state, contract_id) {
        var copied = Array.from(state.contracts.results)
        const index = copied.findIndex(contract => contract.id == contract_id)
        if (index >= 0) {
            // 要素削除
            // delete object
            copied.splice(index, 1)
            state.contracts.results = copied
            state.contracts.count -= 1
        }
    },
    // 契約情報を更新する
    // update contract
    updateContract: function(state, updated_contract) {
        var copied = Array.from(state.contracts.results)
        const index = copied.findIndex(contract => contract.id == updated_contract.id)
        if (index >= 0) {
            // 要素更新
            // update object
            copied[index] = updated_contract
            state.contracts.results = copied
        }
    },

    // ユーザー情報をstateに保持
    // is_superuserは全てのユーザー、それ以外はアカウントに紐づく契約のみ
    // save users, if super user, get all users,
    // while othere users, get only same contract users
    setUsers: function(state, payload) {
        state.users = payload
    },
    // ユーザー情報をstateに追加する
    // add user to state
    addUser: function(state, created_user) {
        var copied = Array.from(state.users.results)
        // 先頭に追加
        // add first
        copied.unshift(created_user)
        state.users.results = copied
        state.users.count += 1
    },
    // ユーザー情報をstateから削除する
    // remove users from state
    deleteUser: function(state, user_id) {
        var copied = Array.from(state.users.results)
        const index = copied.findIndex(user => user.id == user_id)
        if (index >= 0) {
            // 要素削除
            // delete object
            copied.splice(index, 1)
            state.users.results = copied
            state.users.count -= 1
        }
    },
    // ユーザー情報を更新する
    // update users
    updateUser: function(state, updated_user) {
        var copied = Array.from(state.users.results)
        const index = copied.findIndex(user => user.id == updated_user.id)
        if (index >= 0) {
            // 要素更新
            // update object
            copied[index] = updated_user
            state.users.results = copied
        }
        // loggedInUserのstateを更新
        // if updated user equals login user, update loggedInUser object
        if (state.loggedInUser.id == updated_user.id) {
            state.loggedInUser = updated_user;
        }
    },

    // ユーザー情報をstateからクリアする
    // clear users
    clearUsers: function(state) {
        state.users.results = [];
        state.users.count = 0;
    },

    // ログアウト時にstateをクリアする
    // clear state when logged out
    clearUserData: function(state) {
        state.accessToken = '';
        state.refreshToken = '';
        state.loggedInUser = {};
        state.isAuthenticated = false;
    },
}

const getters = {
    accessToken: (state) => state.accessToken,
    refreshToken: (state) => state.refreshToken,
    isAuthenticated: (state) => state.isAuthenticated,
    loggedInUser: (state) => state.loggedInUser,
    contracts: (state) => state.contracts,
    users: (state) => state.users,
}

const actions = {
    // ログイン処理
    // login
    logIn: ({commit}, credentials) => {
        return new Promise((resolve, reject) => {
            const loginURL = '/api/auth/jwt/create'
            const data = {
                email: credentials.email,
                password: credentials.password
            }

            axios.post(loginURL, data)
                .then(res => {
                    commit('setAccessToken', res.data.access)
                    commit('setRefreshToken', res.data.refresh)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ログアウト、stateをクリアする
    // clear state when logged out
    logOut: ({commit}) => {
        commit('clearUserData')
    },

    // トークンを再発行する
    // refresh token
    refreshToken: ({commit, state}) => {
        return new Promise((resolve, reject) => {
            const refreshURL = `/api/auth/jwt/refresh`
            const data = {
                refresh: state.refreshToken
            }

            axios.post(refreshURL, data)
                .then(res => {
                    commit('setAccessToken', res.data.access)
                    commit('setRefreshToken', res.data.refresh)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ユーザー情報の取得
    // get user data
    fetchUser: ({commit}, user_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/${user_id}/`

            axios.get(url)
                .then(res => {
                    commit('setLoggedInUser', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ユーザー情報の取得
    // get user data
    fetchUsers: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            let url = `/api/users/`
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

            axios.get(url)
                .then(res => {
                    commit('setUsers', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ユーザー情報の取得
    // get user data related to contract
    fetchUsersFromContract: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            let url = `/api/users/`
            let query = '';

            if ('contract_id' in data) {
                query = `contract_id=${data.contract_id}`;
            }
            if ('page' in data) {
                if (query.length > 0) {
                    query = query + '&'
                }
                query += `page=${data.page}`;
            }
            url = `${url}?${query}`;
            axios.get(url)
                .then(res => {
                    commit('setUsers', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ユーザー情報の登録
    /*
        data = {
            last_name: "中島",
            first_name: "太郎",
            email: "test@nakashima.co.jp",
            contract: "3f07bf82-2b6e-4988-b722-3ae0b090d784",
            is_staff: true
        }

        contract:契約ID
        is_staff:true = 管理者
    */
    createUser: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/`

            axios.post(url, data)
                .then(res => {
                    commit('addUser', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ユーザー情報更新
    /*
        data = {
            last_name: "中島",
            first_name: "太郎",
            email: "test@nakashima.co.jp",
            contract: "3f07bf82-2b6e-4988-b722-3ae0b090d784",
            is_staff: true
        }

        contract:契約ID
        is_staff:true = 管理者
    */
    updateUser: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/${data.id}/`

            axios.put(url, data.data)
                .then(res => {
                    commit('updateUser', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ユーザー情報の削除
    deleteUser: ({commit}, user_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/${user_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteUser', user_id)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // ユーザー情報のクリア
    clearUser: ({commit}) => {
        commit('clearUsers')
    },

    // 契約情報の取得
    // スーパーユーザーの場合は全ての契約情報、それ以外は、ユーザーに
    // 紐付いた契約情報
    // if is superuser, get all contracts
    // else other users, get only a belong contract
    fetchContracts: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            let url = `/api/contracts/`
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
            axios.get(url)
                .then(res => {
                    commit('setContracts', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // 契約情報の登録
    // スーパーユーザーのみが可能
    /*
        data = {
            company_name": "システムズナカシマ",
            company_name_kana": "システムズナカシマ",
            is_active": true,
            ai_model_max": 5,
            user_max": 5,
            rf_api_key": "[Roboflow API key]",
            subscription_id": "[Subscription key]"
        }

    */
    createContract: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/contracts/`

            axios.post(url, data)
                .then(res => {
                    commit('addContract', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // 契約情報の更新
    // スーパーユーザーのみが可能
    /*
        data = {
            company_name": "システムズナカシマ",
            company_name_kana": "システムズナカシマ",
            is_active": true,
            ai_model_max": 5,
            user_max": 5,
            rf_api_key": "[Roboflow API key]",
            subscription_id": "[Subscription key]"
        }

    */
    updateContract: ({commit}, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/contracts/${data.id}/`

            axios.put(url, data.data)
                .then(res => {
                    commit('updateContract', res.data)
                    resolve(res)
                })
                .catch(err => {
                    console.log(err)
                    reject(err)
                })
        })
    },

    // 契約情報の削除
    deleteContract: ({commit}, contract_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/contracts/${contract_id}/`

            axios.delete(url)
                .then(res => {
                    commit('deleteContract', contract_id)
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