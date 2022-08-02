import axios from "axios"

const state = {
    accessToken: '',
    refreshToken: '',
    loggedInUser: {},
    isAuthenticated: false,
    contracts: {}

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
            const userURL = `/api/users/${user_id}/`

            axios.get(userURL)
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
    // 契約情報の取得
    // スーパーユーザーの場合は全ての契約情報、それ以外は、ユーザーに
    // 紐付いた契約情報
    // if is superuser, get all contracts
    // else other users, get only a belong contract
    fetchContracts: ({commit}) => {
        return new Promise((resolve, reject) => {
            const url = `/api/auth/contracts`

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
}

export default {
    state,
    getters,
    mutations,
    actions
}