<template>
    <v-dialog :value="contractInfo" max-width="600px" persistent>
        <v-card
            elevation="2"
            rounded="lg"
        >
            <!-- title -->
            <v-card-title class="text-h5 font-weight-bold">
                {{ $t('contract.info') }}
            </v-card-title>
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
                {{ $t('common.others') }}
                </v-tab>
                <v-tab
                    key="2"
                >
                {{ $t('user.info') }}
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
                                        :label="$t('contract.table_header.company_name')"
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.company_name"
                                    ></v-text-field>
                                    <v-text-field
                                        :label="$t('contract.company_name_kana')"
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.company_name_kana"
                                    ></v-text-field>
                                </v-row>
                            </v-col>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        :label="$t('contract.table_header.model_num')"
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.ai_model_max"
                                    ></v-text-field>
                                    <v-text-field
                                        :label="$t('contract.table_header.user_num')"
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.user_max"
                                    ></v-text-field>
                                </v-row>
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
                            <v-col cols="6">
                                <v-row>
                                    <v-text-field
                                        :label="$t('roboflow.api_key')"
                                        outlined
                                        class="ma-2"
                                        v-model="editContractInfo.rf_api_key"
                                    ></v-text-field>
                                </v-row>
                            </v-col>
                        </v-card-text>
                    </v-card>
                </v-tab-item>

                <!-- user tab -->
                <v-tab-item
                    key="2"
                    :transition="tabTransition"
                >
                    <v-card flat :min-height="tabMinHeight">
                        <v-card-text>
                            <v-btn color="primary" dark v-on:click="addUser" class="mb-2">
                                {{ $t('common.create') }}
                            </v-btn>
                            <v-data-table
                                :headers="headers"
                                :items="users"
                                class="elevation-1"
                            >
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
                            </v-data-table>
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
                <v-btn color="primary" @click="saveInfo"> {{ $t('common.save') }} </v-btn>
                <v-btn outlined text @click="closeInfo"> {{ $t('common.close') }} </v-btn>
            </v-card-actions>
            <!-- user information dialog -->
            <UserInformationView
                ref="userInfonfoDialog"
                :userInfo="infoDialog"
                :editItem.sync="editUserInfo"
                @saveInfo="saveUser"
                @closeInfo="closeUserDialog"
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
    </v-dialog>
</template>

<script>
import UserInformationView from './UserInformationView'
import EditDeleteMenuView from '../components/EditDeleteMenuView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'

export default {
    components: {
        UserInformationView,
        EditDeleteMenuView,
        DeleteVerifyDialogView,
    },
    name: 'ContractInformationView',
    props: ['contractInfo', 'editItem'],
    data () {
        return {
            infoDialog: false,
            editContractInfo: this.editItem,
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
            users: {},
            editUserInfo: {},
        }
    },
    methods: {
        initialize() {
            this.editUserIndex = -1,
            this.editUserInfo={
                last_name: '',
                first_name: '',
                email: '',
                is_staff: true,
            };
        },
        // information dialog event
        addUser() {
            this.initialize();
            this.openUserDialog();
        },
        editUser(item) {
            this.editUserIndex = this.users.indexOf(item)
            this.editUserInfo = Object.assign({}, item)
            this.openUserDialog();
        },
        saveUser() {
            this.infoDialog = false;
        },
        openUserDialog() {
            this.$refs.userInfonfoDialog.setInfo(this.editUserInfo)
            this.$refs.userInfonfoDialog.tab = 0;
            this.infoDialog = true;
        },
        closeUserDialog() {
            this.infoDialog = false;
        },
        deleteUser() {
            // delete process
            this.closeDeleteDialog();
        },
        deleteConfirm() {
            this.deleteDialog = true;
        },
        closeDeleteDialog() {
            this.deleteDialog = false;
        },
        setInfo(info) {
            // set information to display
            this.editContractInfo = info;
            this.users = [];
            this.getUserFromContract();
        },
        saveInfo () {
            // send save event to parent
            this.$emit('saveInfo');
        },
        closeInfo () {
            // send close event to parent
            this.$emit('closeInfo');
        },
        getUserFromContract() {
            if (this.editContractInfo.id != '') {
                this.$store.dispatch('fetchUsersFromContract', this.editContractInfo.id)
                    .then(res => {
                        console.log(res);
                        this.users = res.data.results;
                    })
                    .catch(err => {
                        console.log(err);
                        this.users = {};
                    })
            }
        }
    },
}
</script>

<style lnag="sass">

</style>