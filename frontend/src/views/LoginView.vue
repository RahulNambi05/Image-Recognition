<template>
    <v-main class="grey lighten-3">
        <v-container>
            <v-card
                class="mx-auto my-16"
                elevation="4"
                :loading=isLoading
                max-width="400"
            >
                <v-img
                    height="100"
                    :src="require('../assets/logo.svg')"
                ></v-img>
                <v-card-text
                    class="mt-5 px-10 pt-5"
                >
                    <v-form>
                        <v-text-field
                            outlined
                            clearable
                            label="メールアドレス"
                        >
                        </v-text-field>
                        <v-text-field
                            outlined
                            clearable
                            label="パスワード"
                            type="password"
                        >
                        </v-text-field>
                    </v-form>
                    
                </v-card-text>
                <v-card-actions
                    class="pl-8 pr-8 pb-8"
                >
                    <v-btn
                        block
                        large
                        color="primary"
                        @click="login"
                    >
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
            }
        },
        methods: {
            login() {
                this.isLoading = true
                this.$router.push({ name: 'aimodels' })
            },

        },
    }
</script>

<style lnag="sass">
</style>