<template>
    <v-main>

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container class="px-4" fluid>
            <v-sheet
                elevation="2"
                min-height="85vh"
                rounded="lg"
            >
                <v-col>
                    <v-btn
                        color="primary"
                        v-on:click="addUser"
                        :disabled="currentUser.is_superuser || addUserBtn"
                        :loading="is_loading_users"
                    >
                        <v-icon>
                            mdi-new-box
                        </v-icon>

                        {{ $t('common.create') }}
                    </v-btn>
                </v-col>

                <!-- user information dialog -->
                <UserInformationView
                    ref="infoDialog"
                    @onSuccessUpdateUser="onSuccessUpdateUser"
                    @onFailedUpdateUser="onFailedUpdateUser"
                    @onSuccessCreateUser="onSuccessCreateUser"
                    @onFailedCreateUser="onFailedCreateUser"
                ></UserInformationView>

                <v-col>
                    <v-card
                        class="mx-auto"
                        outlined
                        :disabled="is_loading_users"
                    >
                        <v-card-title>
                        <v-spacer></v-spacer>
                        <v-spacer></v-spacer>
                        <!-- input serch text -->
                        <v-text-field
                            v-model="search"
                            append-icon="mdi-magnify"
                            :label="$t('common.search')"
                            single-line
                            hide-details
                        ></v-text-field>
                        </v-card-title>
                        <v-data-table
                            :headers="headers"
                            :items="users"
                            class="elevation-1"
                            style="cursor: pointer"
                            @click:row="editUser"
                            :hide-default-footer="true"
                            :items-per-page="this.$dataTableItemsPerPage"
                            :loading="is_loading_users"
                        >
                            <!-- user name -->
                            <template v-slot:[`item.last_name`]="{ item }">
                                {{ item.last_name + " " + item.first_name }}
                            </template>
                            <!-- company name -->
                            <template v-slot:[`item.contract`]="{ item }">
                                {{ item.contract.company_name }}
                            </template>
                            <!-- user autholity -->
                            <template v-slot:[`item.is_staff`]="{ item }">
                                {{ item.is_staff ? $t('user.admin') : $t('user.general') }}
                            </template>
                            <!-- set icon for edit or delete -->
                            <template v-slot:[`item.actions`]="{ item }">
                            <EditDeleteMenuView
                                v-if="currentUser.id != item.id"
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
                    </v-card>
                </v-col>
            </v-sheet>
        </v-container>
        <!-- delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteMessage.title"
            :message="deleteMessage.message"
            :isOpen="deleteDialog"
            @deleteItem="deleteUser"
            @closeDelete="closeDeleteDialog"
        >
        </DeleteVerifyDialogView>
        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </v-main>
</template>

<script>
import { mapState } from 'vuex'
import HeaderView from '../components/HeaderView'
import UserInformationView from '../components//UserInformationView'
import EditDeleteMenuView from '../components/EditDeleteMenuView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import SnackView from '../components/SnackView'

export default {
    components: {
        HeaderView,
        UserInformationView,
        EditDeleteMenuView,
        DeleteVerifyDialogView,
        SnackView,
    },
    computed: {
        ...mapState({
            currentUser: state => state.account.loggedInUser,
            users: state => state.account.users.results,
            users_count: state => state.account.users.count,
        }),
        page_count: function() {
            return this.$Utils.calcPageCount(this.users_count);
        },
        addUserBtn: function() {
            return this.currentUser.contract_users <= this.users_count;
        },
    },
    mounted: function () {
        document.title = this.$t('appbar.menus.users')
    },
    data() {
        return {
            // delete dialog
            deleteDialog: false,
            deleteMessage: {title: this.$t('user.delete_dialog.title'), message: this.$t('user.delete_dialog.message'),},

            // data table setting
            search: '',
            headers: [
                { text: this.$t('user.table_header.name'), align: 'start',value: 'last_name'},
                { text: this.$t('user.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('user.table_header.email'), sortable: false, value: 'email' },
                { text: this.$t('user.table_header.is_admin'), sortable: false, value: 'is_staff' },
                { text: '', sortable: false, value: 'actions', align: 'right' },
            ],
            editUserInfo: {},
            page: 1,
            is_loading_users: false,
        }
    },
    methods: {
        initialize() {
            this.editUserInfo={
                id: '',
                contract: this.currentUser.contract,
                last_name: '',
                first_name: '',
                email: '',
                is_staff: false,
                password: '',
                password_confirm: '',
            };
        },
        async fetchUsers() {
            this.is_loading_users = true
            try {
                const res = await this.$store.dispatch('fetchUsers', {page: this.page, search: this.search});
                console.log(res);
            } catch(err) {
                console.log(err);
            } finally {
                this.is_loading_users = false
            }
        },
        // information dialog event
        addUser() {
            this.initialize();
            this.openInfoDialog();
        },
        editUser(item) {
            if (this.currentUser.id == item.id) {
                return;
            }
            this.editUserInfo = Object.assign({}, item);
            this.openInfoDialog();
        },
        openInfoDialog() {
            this.$refs.infoDialog.setInfo(this.editUserInfo);
            this.$refs.infoDialog.showDialog(true);
        },
        // user detail dialog response
        onSuccessUpdateUser(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'));
            console.log(res)
        },
        onFailedUpdateUser(err) {
            // this.$refs.snackView.showError(this.$Utils.getErrorMessage(err))
            console.log(err)
        },
        onSuccessCreateUser(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_create'));
            this.page = 1;
            console.log(res)
        },
        onFailedCreateUser(err) {
            //this.$refs.snackView.showError(this.$Utils.getErrorMessage(err))
            console.log(err)
        },

        // delete user
        async deleteUser() {
            try {
                // delete process
                const res = await this.$store.dispatch('deleteUser', this.editUserInfo.id);
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'));
                this.deleteDialog = false;
                await this.fetchUsers();
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(this.$t('common.failed_delete'));
                console.log(err);
            }
        },
        deleteConfirm(item) {
            this.editUserInfo = Object.assign({}, item);
            this.deleteDialog = true;
        },
        closeDeleteDialog() {
            this.deleteDialog = false;
        },
    },
    watch: {
        page: function() {
            this.fetchUsers();
        },
        search: function() {
            this.page = 1;
            this.fetchUsers();
        },
        page_count: function() {
            if(0 < this.page_count && this.page_count < this.page) {
                this.page = this.page_count;
            }
        },
    },
    created: function() {
        this.fetchUsers();
        this.headers[1].sortable = this.currentUser.is_superuser;
    },
}
</script>

<style lnag="sass">
</style>
