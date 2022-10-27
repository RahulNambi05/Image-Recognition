<template>
    <v-dialog :value="is_show" max-width="600px" persistent>
        <v-card
            elevation="2"
            rounded="lg"
            :disabled="isSaving"
        >
            <!-- title -->
            <v-card-title class="text-h5 font-weight-bold">
                {{ isProfileView ? $t('appbar.menus.profile') : $t('user.setting') }}
            </v-card-title>
            <v-divider></v-divider>
            <v-tabs
                v-model="tab"
            >
                <v-tab
                    key="0"
                >
                {{ $t('common.basic_info') }}
                </v-tab>
                <v-tab
                    key="1"
                >
                <v-icon left color="red" v-if="this.userData.id === ''">
                    mdi-alert-circle
                </v-icon>
                {{ $t('user.certification') }}
                </v-tab>
            </v-tabs>
            <v-tabs-items
                v-model="tab"
            >
                <!-- basic information tab -->
                <v-tab-item
                    key="0"
                    :transition="tabTransition"
                >
                    <v-card flat  :min-height="tabMinHeight">
                        <v-card-text>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        outlined
                                        class="ma-2"
                                        v-model="userData.last_name"
                                        :rules="[rules.required_last_name]"
                                        :maxlength="max_length.last_name"
                                    >
                                        <template v-slot:label>
                                            <FieldRequireChipView> {{ $t('user.last_name') }} </FieldRequireChipView>
                                        </template>
                                    </v-text-field>
                                    <v-text-field
                                        outlined
                                        class="ma-2"
                                        v-model="userData.first_name"
                                        :rules="[rules.required_first_name]"
                                        :maxlength="max_length.first_name"
                                    >
                                        <template v-slot:label>
                                            <FieldRequireChipView> {{ $t('user.first_name') }} </FieldRequireChipView>
                                        </template>
                                    </v-text-field>
                                </v-row>
                            </v-col>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        outlined
                                        class="ma-2"
                                        v-model="userData.email"
                                        :rules="[rules.required_email, rules.email]"
                                        :maxlength="max_length.email"
                                    >
                                        <template v-slot:label>
                                            <FieldRequireChipView> {{ $t('user.table_header.email') }} </FieldRequireChipView>
                                        </template>
                                    </v-text-field>
                                </v-row>
                            </v-col>
                            <v-col
                                cols="12"
                                sm="4">
                                <v-switch
                                    flat
                                    inset
                                    :label="$t('user.admin')"
                                    hide-details
                                    class="pa-0 ma-0"
                                    v-model="userData.is_staff"
                                    :disabled="isProfileView"
                                ></v-switch>
                            </v-col>
                        </v-card-text>
                    </v-card>
                </v-tab-item>

                <!-- others tab-->
                <v-tab-item
                    key="1"
                    :transition="tabTransition"
                >
                    <v-card flat :min-height="tabMinHeight">
                        <v-card-text>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        :label="$t('common.password')"
                                        outlined
                                        class="ma-2"
                                        v-model="userData.password"
                                        :append-icon="password_show ? 'mdi-eye' : 'mdi-eye-off'"
                                        @click:append="password_show = !password_show"
                                        :type="password_show ? 'text' : 'password'"
                                        :error="password_error"
                                        :error-messages="password_error_message"
                                        @input="check_password()"
                                        :maxlength="max_length.password"
                                    ></v-text-field>
                                    <v-text-field
                                        :label="$t('common.password_confirm')"
                                        outlined
                                        class="ma-2"
                                        v-model="userData.password_confirm"
                                        :append-icon="password_confirm_show ? 'mdi-eye' : 'mdi-eye-off'"
                                        @click:append="password_confirm_show = !password_confirm_show"
                                        :type="password_confirm_show ? 'text' : 'password'"
                                        :error="password_confirm_error"
                                        :error-messages="password_confirm_error_message"
                                        @input="check_password()"
                                    ></v-text-field>
                                </v-row>
                            </v-col>
                        </v-card-text>
                    </v-card>
                </v-tab-item>
            </v-tabs-items>
            <!-- right justified -->
            <v-divider></v-divider>
                <v-card-actions class="pa-4">
                <v-spacer></v-spacer>
                <v-btn
                :disabled="!this.is_save_available()"
                    color="primary"
                    :loading="isLoading"
                    @click="saveInfo">
                    {{ $t('common.save') }}
                </v-btn>
                <v-btn @click="showDialog(false)"> {{ $t('common.close') }} </v-btn>
            </v-card-actions>
        </v-card>
        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </v-dialog>
</template>

<script>
import SnackView from '../components/SnackView'

export default {
    name: 'UserInformationView',
    components: {
        SnackView,
    },
    data () {
        return {
            is_show: false,
            // effect to display tab
            tabTransition: "fade",
            tabMinHeight: "18rem",
            // initialize tab index
            tab: 0,
            userData: {},
            password_show: false,
            password_confirm_show: false,
            isProfileView: false,
            isLoading: false,

            isSaving: false,

            rules: {
                required_last_name: value => !!value || this.$t('user.error.required_last_name'),
                required_first_name: value => !!value || this.$t('user.error.required_first_name'),
                required_email: value => !!value || this.$t('user.error.required_email'),
                email: value => {
                    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                return pattern.test(value) || this.$t('login.error.enter_email')
                },
            },
            password_error: false,
            password_error_message: "",
            password_confirm_error: false,
            password_confirm_error_message: "",

            max_length: {
                first_name: 150,
                last_name: 150,
                email:254,
                password: 128,
            },
        }
    },

    methods: {
        /**
         * 保存ボタンの押下が可能化
         */
         is_save_available() {
            if (typeof this.userData.last_name === "undefined") {
                return false
            } else if (this.userData.last_name.length == 0) {
                return false
            }
            if (typeof this.userData.first_name === "undefined") {
                return false
            } else if (this.userData.first_name.length == 0) {
                return false
            }
            if (typeof this.userData.email === "undefined") {
                return false
            } else if (this.userData.email.length == 0) {
                return false
            } else {
                const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
                if (!pattern.test(this.userData.email)) {
                    return false
                }
            }
            if (this.userData.id === '' ) {
                if (this.userData.password === '') {
                    return false
                }
            }
            if (this.userData.password != '' || this.userData.password_confirm != '') {
                if (this.userData.password != this.userData.password_confirm) return false
            }
            return true
        },
        setInfo(info) {
            // set information to display
            this.userData = info;
        },
        async saveInfo() {
            // send save event to parent
            this.isLoading = true
            this.isSaving = true
            let res;
            if (this.userData.id === '') {
                try {
                    // create
                    res = await this.$store.dispatch('createUser', this.userData);
                    this.$emit('onSuccessCreateUser', res);
                    this.is_show = false;
                } catch (err) {
                    this.$refs.snackView.showError(this.$Utils.getErrorMessage(err))
                    this.$emit('onFailedCreateUser', err);
                } finally {
                    this.isLoading = false
                    this.isSaving = false
                }
            }
            else {
                try {
                    // update
                    res = await this.$store.dispatch('updateUser', { id:this.userData.id, data:this.userData });
                    this.$emit('onSuccessUpdateUser', res);
                    this.is_show = false;
                } catch (err) {
                    this.$refs.snackView.showError(this.$Utils.getErrorMessage(err))
                    this.$emit('onFailedUpdateUser', err);
                } finally {
                    this.isLoading = false
                    this.isSaving = false
                }
            }

        },
        showDialog(show) {
            this.tab = 0;
            this.is_show = show;
        },
        /**
         * パスワード入力時の一致チェック
         */
        check_password() {
            if (this.userData.password != '' || this.userData.password_confirm != '') {
                if (this.userData.password != this.userData.password_confirm) {
                    this.password_error = true
                    this.password_error_message = this.$t('user.error.password_does_not_match')
                    this.password_confirm_error =  true
                    this.password_confirm_error_message = this.$t('user.error.confirm_password_does_not_match')
                } else {
                    this.password_error = false
                    this.password_error_message = ""
                    this.password_confirm_error =  false
                    this.password_confirm_error_message = ""
                }
            } else {
                    this.password_error = false
                    this.password_error_message = ""
                    this.password_confirm_error =  false
                    this.password_confirm_error_message = ""
            }
        },
    }
}
</script>

<style lnag="sass">

</style>