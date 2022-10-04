import axios from 'axios'
import store from '../store/index'
import router from '../router'

export default function axiosSetup() {
    axios.defaults.baseURL = process.env.VUE_APP_ROOT_API;
    axios.interceptors.request.use(
        function(config) {
            const token = store.getters.accessToken;
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        function(error) {
            return Promise.reject(error);
        }
    )
}

axios.interceptors.response.use(
    function (response) {
        return response;
    },
    async function (error) {
        const originalRequest = error.config;

        // ログインしていないのでログインページへ
        // rediret to login page
        if (error.response.status == 401 && originalRequest.url.includes('/api/auth/jwt/refresh')) {
            store.commit('clearUserData');
            router.push({ name: 'login' });
            return Promise.reject(error)
        } else if (error.response.status == 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            store.dispatch('refreshToken')
                .then(res => {
                    console.log(res)
                    axios(originalRequest);
                })
        }

        return Promise.reject(error);
    }
)