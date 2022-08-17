<template>
    <v-main>

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container class="px-16" fluid>
            <v-sheet
                elevation="2"
                min-height="85vh"
                rounded="lg"
            >
                <v-col>
                    <v-btn color="primary" dark v-on:click="addUser">
                        {{ $t('common.create') }}
                    </v-btn>
                </v-col>

                <!-- user information dialog -->
                <UserInformationView
                    ref="infoDialog"
                    :userInfo="infoDialog"
                    :editItem.sync="editUserInfo"
                    @saveInfo="saveInfo"
                    @closeInfo="closeInfoDialog"
                ></UserInformationView>

                <v-col>
                    <v-card
                        class="mx-auto"
                        outlined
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
                            :search="search"
                            class="elevation-1"
                            style="cursor: pointer"
                            @click:row="editUser"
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
        })
    },
    data() {
        return {
            // detail info dialog
            infoDialog: false,
            editUserIndex: -1,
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
            users: [],
            editUserInfo: {},
        }
    },
    methods: {
        initialize() {
            this.editUserIndex = -1;
            this.editUserInfo={
                contract: this.currentUser.contract,
                last_name: '',
                first_name: '',
                email: '',
                is_staff: false,
                password: '',
                password_confirm: '',
            };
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
            this.editUserIndex = this.users.indexOf(item);
            this.editUserInfo = Object.assign({}, item);
            this.openInfoDialog();
        },
        saveInfo() {
            // save process
            if (this.editUserIndex > -1) {
                this.$store.dispatch('updateUser', { id:this.editUserInfo.id, data:this.editUserInfo })
                    .then(res => {
                        Object.assign(this.users[this.editUserIndex], this.editUserInfo);
                        this.$refs.snackView.showSuccess(this.$t('common.success_update'));
                        this.closeInfoDialog();
                        console.log(res);
                    })
                    .catch(err => {
                        this.$refs.snackView.showError(err.request.response);
                        console.log(err);
                    })
            } else {
                this.$store.dispatch('createUser', this.editUserInfo)
                    .then(res => {
                        this.users.push(res.data);
                        this.$refs.snackView.showSuccess(this.$t('common.success_create'));
                        this.closeInfoDialog();
                        console.log(res);
                    })
                    .catch(err => {
                        this.$refs.snackView.showError(err.request.response);
                        console.log(err);
                    })
            }
        },
        openInfoDialog() {
            this.$refs.infoDialog.setInfo(this.editUserInfo);
            this.$refs.infoDialog.tab = 0;
            this.infoDialog = true;
        },
        closeInfoDialog() {
            this.infoDialog = false;
        },
        deleteUser() {
            // delete process
            this.$store.dispatch('deleteUser', this.editUserInfo.id)
                .then(res => {
                    this.users.splice(this.editUserIndex, 1);
                    this.$refs.snackView.showSuccess(this.$t('common.success_delete'));
                    this.closeDeleteDialog();
                    console.log(res);
                })
                .catch(err => {
                    this.$refs.snackView.showError(err.request.response);
                    console.log(err);
                })
        },
        deleteConfirm(item) {
            this.editUserIndex = this.users.indexOf(item);
            this.editUserInfo = Object.assign({}, item);
            this.deleteDialog = true;
        },
        closeDeleteDialog() {
            this.deleteDialog = false;
        },
    },
    created: function() {
        this.$store.dispatch('fetchUsers')
            .then(res => {
                this.users = res.data.results;
                console.log(res);
            })
            .catch(err => {
                console.log(err);
            })
        this.headers[1].sortable = this.currentUser.is_superuser;
    },
}
</script>

<style lnag="sass">
</style>
