import axios from "axios"

const state = {
    accessToken: '',
    refreshToken: '',
    loggedInUser: {},
    isAuthenticated: false,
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
    // ログアウト時にstateをクリアする
    // clear state when logged out
    clearUserData: function(state) {
        state.accessToken = '';
        state.refreshToken = '';
        state.loggedInUser = {};
        state.isAuthenticated = false;
    }
}

const getters = {
    accessToken: (state) => state.accessToken,
    refreshToken: (state) => state.refreshToken,
    isAuthenticated: (state) => state.isAuthenticated,
    loggedInUser: (state) => state.loggedInUser,
}

const actions = {
    // ログイン処理
    // login
    logIn: ({commit, dispatch}, credentials) => {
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
                    dispatch('fetchUser', res.data.user_id)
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
    }
}

export default {
    state,
    getters,
    mutations,
    actions
}