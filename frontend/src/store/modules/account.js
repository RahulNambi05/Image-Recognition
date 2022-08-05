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
    // 契約情報をstateに保持
    // is_superuserは全てのユーザー、それ以外はアカウントに紐づく契約のみ
    // save users, if super user, get all users,
    // while othere users, get only same contract users
    setUsers: function(state, payload) {
        state.users = payload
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
    fetchUsers: ({commit}) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/`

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
    fetchUsersFromContract: (context, contract_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/?contract_id=${contract_id}`

            axios.get(url)
                .then(res => {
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
    createUser: (context, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/`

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
    updateUser: (context, user_id, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/${user_id}/`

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

    // ユーザー情報の削除
    deleteUser: (context, user_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/users/${user_id}/`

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

    // 契約情報の取得
    // スーパーユーザーの場合は全ての契約情報、それ以外は、ユーザーに
    // 紐付いた契約情報
    // if is superuser, get all contracts
    // else other users, get only a belong contract
    fetchContracts: ({commit}) => {
        return new Promise((resolve, reject) => {
            const url = `/api/contracts/`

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
    createContract: (context, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/contracts/`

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
    updateContract: (context, contract_id, data) => {
        return new Promise((resolve, reject) => {
            const url = `/api/contracts/${contract_id}/`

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

    // 契約情報の削除
    deleteContract: (context, contract_id) => {
        return new Promise((resolve, reject) => {
            const url = `/api/contracts/${contract_id}/`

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