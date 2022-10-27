<template>
    <v-dialog :value="is_show" max-width="600px" persistent>
        <v-card
            elevation="2"
            rounded="lg"
            :disabled="isSaving"
        >
            <!-- title -->
            <v-card-title class="text-h5 font-weight-bold">
                {{ $t('contract.info') }}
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
                {{ $t('user.info') }}
                </v-tab>
                <v-tab
                    key="2"
                >
                {{ $t('common.others') }}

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
                    <v-card flat :min-height="tabMinHeight">
                        <v-card-text>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.company_name"
                                        :rules="[rules.required_company_name]"
                                        :maxlength="max_length.company_name"
                                    >
                                        <template v-slot:label>
                                            <FieldRequireChipView> {{ $t('contract.table_header.company_name') }} </FieldRequireChipView>
                                        </template>
                                    </v-text-field>
                                    <v-text-field
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.company_name_kana"
                                        :rules="[rules.required_company_name_kana]"
                                        :maxlength="max_length.company_name_kana"
                                    >
                                        <template v-slot:label>
                                            <FieldRequireChipView> {{ $t('contract.company_name_kana') }} </FieldRequireChipView>
                                        </template>
                                    </v-text-field>
                                </v-row>
                            </v-col>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.ai_model_max"
                                        type="number"
                                        min="0"
                                        :rules="[rules.required_ai_model_max, rules.is_natural_number]"
                                    >
                                        <template v-slot:label>
                                            <FieldRequireChipView> {{ $t('contract.table_header.model_num') }} </FieldRequireChipView>
                                        </template>
                                    </v-text-field>
                                    <v-text-field
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.user_max"
                                        type="number"
                                        min="0"
                                        :rules="[rules.required_user_max, rules.is_natural_number]"
                                    >
                                        <template v-slot:label>
                                            <FieldRequireChipView> {{ $t('contract.table_header.user_num') }} </FieldRequireChipView>
                                        </template>
                                    </v-text-field>
                                </v-row>
                            </v-col>
                        </v-card-text>
                    </v-card>
                </v-tab-item>

                <!-- user tab -->
                <v-tab-item
                    key="1"
                    :transition="tabTransition"
                >
                    <v-card flat :min-height="tabMinHeight">
                        <v-card-text>
                            <v-btn color="primary" v-on:click="addUser" class="mb-2" :disabled="addUserBtn || !this.is_save_available()">
                                {{ $t('common.create') }}
                            </v-btn>
                            <v-data-table
                                :headers="headers"
                                :items="users"
                                class="elevation-1 overflow-y-auto"
                                style="cursor: pointer;max-height: 230px;"
                                @click:row="editUser"
                                :hide-default-footer="true"
                                :items-per-page="this.$dataTableItemsPerPage"
                            >
                                <!-- user name -->
                                <template v-slot:[`item.last_name`]="{ item }">
                                    {{ item.last_name + " " + item.first_name }}
                                </template>
                                <!-- user autholity -->
                                <template v-slot:[`item.is_staff`]="{ item }">
                                    {{ item.is_staff ? $t('user.admin') : $t('user.general') }}
                                </template>
                                <!-- set icon for edit or delete -->
                                <template v-slot:[`item.actions`]="{ item }">
                                    <EditDeleteMenuView
                                        @editItem="editUser(item)"
                                        @deleteItem="deleteConfirm(item)"
                                    ></EditDeleteMenuView>
                                </template>
                                <!-- カスタム ページャー-->
                                <template v-slot:footer>
                                    <v-pagination
                                        v-model="page"
                                        v-show="page_count > 0"
                                        :length="page_count"
                                        :total-visible="10"
                                    >
                                    </v-pagination>
                                </template>
                            </v-data-table>
                        </v-card-text>
                    </v-card>
                </v-tab-item>

                <!-- others tab-->
                <v-tab-item
                    key="2"
                    :transition="tabTransition"
                >
                    <v-card flat :min-height="tabMinHeight">
                        <v-card-text>
                            <v-col cols="6">
                                <v-row>
                                    <v-text-field
                                        :label="$t('roboflow.api_key')"
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.rf_api_key"
                                        :maxlength="max_length.rf_api_key"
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
                <v-switch
                    flat
                    inset
                    :label="$t('common.valid')"
                    hide-details
                    v-if="tab == 0"
                    class="pa-0 ma-0"
                    v-model="editContractInfo.is_active"
                ></v-switch>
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
            <!-- user information dialog -->
            <UserInformationView
                ref="userInfoDialog"
                @onSuccessUpdateUser="onSuccessUpdateUser"
                @onFailedUpdateUser="onFailedUpdateUser"
                @onSuccessCreateUser="onSuccessCreateUser"
                @onFailedCreateUser="onFailedCreateUser"
            ></UserInformationView>
            <!-- delete verify dialog -->
            <DeleteVerifyDialogView
                :title="deleteMessage.title"
                :message="deleteMessage.message"
                :isOpen="deleteDialog"
                @deleteItem="deleteUser"
                @closeDelete="closeDeleteDialog"
            >
            </DeleteVerifyDialogView>
        </v-card>
        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </v-dialog>
</template>

<script>
import { mapState } from 'vuex'
import UserInformationView from './UserInformationView'
import EditDeleteMenuView from './EditDeleteMenuView'
import DeleteVerifyDialogView from './DeleteVerifyDialogView'
import SnackView from '../components/SnackView'

export default {
    components: {
        UserInformationView,
        EditDeleteMenuView,
        DeleteVerifyDialogView,
        SnackView,
    },
    name: 'ContractInformationView',
    computed: {
        ...mapState({
            users: state => state.account.users.results,
            users_count: state => state.account.users.count,
        }),
        page_count: function() {
            return this.$Utils.calcPageCount(this.users_count);
        },
        addUserBtn: function() {
            return this.editContractInfo.user_max <= this.users_count;
        },
    },
    data () {
        return {
            is_show: false,
            editContractInfo: {},

            infoDialog: false,
            editUserIndex: -1,
            // delete dialog
            deleteDialog: false,
            deleteMessage: {title: this.$t('user.delete_dialog.title'), message: this.$t('user.delete_dialog.message'),},
            tabTransition: 'fade',
            tabMinHeight: '17rem',
            tab: 0,
            headers: [
                { text: this.$t('user.table_header.name'), align: 'start',value: 'last_name'},
                { text: this.$t('user.table_header.email'), sortable: false, value: 'email' },
                { text: this.$t('user.table_header.is_admin'), sortable: false, value: 'is_staff' },
                { text: '', sortable: false, value: 'actions' },
            ],
            editUserInfo: {},
            page: 1,
            isLoading: false,
            isSaving: false,
            rules: {
                required_company_name: value => !!value || this.$t('contract.error.enter_company_name'),
                required_company_name_kana: value => !!value || this.$t('contract.error.enter_company_name_kana'),
                required_ai_model_max: value => !!value || this.$t('contract.error.enter_ai_model_max'),
                required_user_max: value => !!value || this.$t('contract.error.enter_user_max'),
                is_natural_number: value => {
                    return 0 <= value || this.$t('contract.error.is_natural_number')
                },
            },
            max_length: {
                company_name: 128,
                company_name_kana: 256,
                rf_api_key: 64,
            },
        }
    },
    methods: {
        initialize() {
            this.editUserInfo={
                id: '',
                contract: this.editContractInfo.id,
                last_name: '',
                first_name: '',
                email: '',
                is_staff: true,
                password: '',
                password_confirm: '',
            };
        },
        showDialog(show) {
            this.tab = 0;
            this.is_show = show;
        },

        // information dialog event
        async addUser() {

            if (this.editContractInfo.id === '') {
                try {
                    const res = await this.$store.dispatch('createContract', this.editContractInfo);
                    this.editContractInfo.id = res.data.id;
                    this.initialize();
                    this.openUserDialog();
                    console.log(res)
                } catch (err) {
                    this.$emit('onFailedCreateContract', err);
                    return;
                }
            }
            else {
                try {
                    const res = await this.$store.dispatch('updateContract', { id:this.editContractInfo.id, data:this.editContractInfo});
                    this.initialize();
                    this.openUserDialog();
                    console.log(res)
                } catch (err) {
                    this.$emit('onFailedUpdateContract', err);
                }
            }

        },
        editUser(item) {
            this.editUserInfo = Object.assign({}, item);
            this.openUserDialog();
        },
        openUserDialog() {
            this.$refs.userInfoDialog.setInfo(this.editUserInfo);
            this.$refs.userInfoDialog.showDialog(true);
        },
        closeUserDialog() {
            this.infoDialog = false;
        },
        // user detail dialog response
        onSuccessUpdateUser(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'));
            console.log(res)
        },
        onFailedUpdateUser(err) {
            this.$refs.snackView.showError(this.$Utils.getErrorMessage(err))
            console.log(err)
        },
        onSuccessCreateUser(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_create'));
            this.page = 1;
            console.log(res)
        },
        onFailedCreateUser(err) {
            this.$refs.snackView.showError(this.$Utils.getErrorMessage(err))
            console.log(err)
        },
        async deleteUser() {
            try {
                // delete process
                const res = await this.$store.dispatch('deleteUser', this.editUserInfo.id);
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'));
                this.closeDeleteDialog();
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(this.$t('common.failed_delete'));
                console.log(err);
            }
        },
        deleteConfirm(item) {
            this.editUserIndex = this.users.indexOf(item);
            this.editUserInfo = Object.assign({}, item);
            this.deleteDialog = true;
        },
        closeDeleteDialog() {
            this.deleteDialog = false;
        },

        setInfo(info) {
            // set information to display
            this.editContractInfo = info;
            this.getUserFromContract();
        },
        async saveInfo () {
            let res;
            this.isLoading = true
            this.isSaving = true
            if (this.editContractInfo.id === '') {
                // create
                try {
                    res = await this.$store.dispatch('createContract', this.editContractInfo);
                    this.$emit('onSuccessCreateContract', res);
                    this.is_show = false;
                } catch (err) {
                    this.$emit('onFailedCreateContract', err);
                } finally {
                    this.isLoading = false
                    this.isSaving = false
                }
            }
            else {
                // update
                try {
                    res = await this.$store.dispatch('updateContract', { id:this.editContractInfo.id, data:this.editContractInfo});
                    this.$emit('onSuccessUpdateContract', res);
                    this.is_show = false;
                } catch (err) {
                    this.$emit('onFailedUpdateContract', err);
                } finally {
                    this.isLoading = false
                    this.isSaving = false
                }
            }
        },

        async getUserFromContract() {
            try {
                if (this.editContractInfo.id != '') {
                    const res = await this.$store.dispatch('fetchUsersFromContract', { contract_id:this.editContractInfo.id, page: this.page });
                    console.log(res);
                }
                else {
                    this.$store.dispatch('clearUser');
                }
            } catch (err) {
                console.log(err);
            }
        },
        is_save_available() {
            if (typeof this.editContractInfo.company_name === "undefined") {
                return false
            } else if (this.editContractInfo.company_name.length == 0){
                return false
            }
            if (typeof this.editContractInfo.company_name_kana === "undefined") {
                return false
            } else if (this.editContractInfo.company_name_kana.length == 0){
                return false
            }
            if (typeof this.editContractInfo.ai_model_max === "undefined") {
                return false
            } else if (this.editContractInfo.ai_model_max.length == 0 || this.editContractInfo.ai_model_max < 0){
                return false
            }
            if (typeof this.editContractInfo.user_max === "undefined") {
                return false
            } else if (this.editContractInfo.user_max.length == 0 || this.editContractInfo.user_max < 0){
                return false
            }
            return true
        },
    },
    watch: {
        page: function() {
            this.getUserFromContract();
        },
        page_count: function() {
            if(0 < this.page_count && this.page_count < this.page) {
                this.page = this.page_count;
            }
        },
    },
}
</script>

<style lnag="sass">

</style>