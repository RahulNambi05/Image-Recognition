<template>
    <v-main>
        <v-container fluid>
            <div class="mx-auto my-8" max-width="400">
            <v-container>
                    <v-img
                        contain
                        height="120"
                        :src="require('../assets/logo.svg')">
                    </v-img>
                </v-container>
            </div>

            <v-card class="mx-auto my-8" elevation="4" :loading=isLoading max-width="400">

                <v-card-text class="mt-5 px-10 pt-16">
                    <v-form>
                        <v-text-field
                            outlined
                            clearable
                            :label="$t('common.email')"
                            :rules="[rules.required_email, rules.email]"
                            v-model="email">
                        </v-text-field>
                        <v-text-field
                            class="mt-2"
                            outlined
                            clearable
                            :label="$t('common.password')"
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
                            {{ message }}
                        </v-alert>
                    </v-form>

                </v-card-text>
                <v-card-actions class="pl-8 pr-8 pb-8">
                    <v-btn block large color="primary" @click="login">
                        <v-icon left>
                            mdi-login
                        </v-icon>
                        {{ $t('common.login')}}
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
            message: this.$t('login.error.no_email_or_password'),
            email: "",
            password:"",
            rules: {
                required_email: value => !!value || this.$t('login.error.enter_email'),
                required_password: value => !!value || this.$t('login.error.enter_password'),
                email: value => {
                    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                return pattern.test(value) || this.$t('login.error.enter_email')
                },
            },
        }
    },
    mounted: function () {
        document.title = this.$t('common.login')
    },
    methods: {
        async login() {
            this.isLoginError = false;
            this.isLoading = true;

            // get input data
            var credentials = {
                email: this.$data.email,
                password: this.$data.password
            }
            var res = null

            try {
                res = await this.$store.dispatch('logIn', credentials)
                res = await this.$store.dispatch('fetchUser', res.data.user_id)
                
                // スーパーユーザーでない場合、契約が有効化チェック
                if (!res.data.is_superuser) {
                    res = await this.$store.dispatch('fetchContracts', {})
                    if (!res.data.results[0].is_active) {
                        this.message = this.$t('login.error.not_available')
                        this.isLoginError = true;
                        this.isLoading = false;
                        return
                    }
                }
                // AIモデル一覧へ
                this.isLoading = false;
                console.log(res);
                this.$router.push({ name: 'aimodels' });
            } catch(err) {
                this.message = this.$t('login.error.no_email_or_password'),
                this.isLoginError = true;
                console.log(err);
                this.isLoading = false;
            }

        },

    },
}
</script>

<style lnag="sass">
</style>