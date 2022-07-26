<template>
    <v-main class="grey lighten-3">
        <v-container fluid>
            <v-card class="mx-auto my-16" elevation="4" :loading=isLoading max-width="400">
                <v-container>
                    <v-img
                        contain
                        height="120"
                        :src="require('../assets/logo.svg')">
                    </v-img>
                </v-container>

                <v-card-text class="mt-5 px-10 pt-5">
                    <v-form>
                        <v-text-field
                            outlined
                            clearable
                            label="メールアドレス"
                            :rules="[rules.required_email, rules.email]"
                            v-model="email">
                        </v-text-field>
                        <v-text-field
                            class="mt-2"
                            outlined
                            clearable
                            label="パスワード"
                            type="password"
                            :rules="[rules.required_password]"
                            v-model="password"
                            >
                        </v-text-field>

                        <v-alert
                            text
                            outlined
                            dismisslable
                            border="left"
                            type="error"
                            v-show="isLoginError"
                            transition="scale-transition">
                            メールアドレスまたはパスワードが正しくありません。
                        </v-alert>
                    </v-form>

                </v-card-text>
                <v-card-actions class="pl-8 pr-8 pb-8">
                    <v-btn block large color="primary" @click="login">
                        <v-icon left>
                            mdi-login
                        </v-icon>
                        ログイン
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-container>
    </v-main>
</template>

<script>
export default {
    name: 'Login',
    data() {
        return {
            isLoading: false,
            isLoginError: false,
            email: "",
            password:"",
            rules: {
                required_email: value => !!value || 'メールアドレスを入力してください',
                required_password: value => !!value || 'パスワードを入力してください',
                email: value => {
                    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                return pattern.test(value) || 'メールアドレスを入力してください'
                },
            },
        }
    },
    methods: {
        login() {
            this.isLoginError = false;
            this.isLoading = true;

            // get input data
            var credentials = {
                email: this.$data.email,
                password: this.$data.password
            }

            this.$store.dispatch('logIn', credentials)
                .then(res => {
                    console.log(res);
                    this.isLoading = false;
                    this.$router.push({ name: 'aimodels' });
                })
                .catch(err => {
                    this.isLoginError = true;
                    console.log(err);
                    this.isLoading = false;
                })
        },

    },
}
</script>

<style lnag="sass">
</style>