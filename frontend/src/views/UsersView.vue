<template>
    <v-main class="grey lighten-3">

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container fluid>
            <v-sheet
                elevation="2"
                min-height="80vh"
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
                            :items="tableData"
                            :search="search"
                            class="elevation-1"
                        >
                            <!-- user autholity -->
                            <template v-slot:[`item.is_admin`]="{ item }">
                                {{ item.is_admin ? $t('user.admin') : $t('user.general') }}
                            </template>
                            <!-- set icon for edit or delete -->
                            <template v-slot:[`item.actions`]="{ item }">
                            <EditDeleteMenuView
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
    </v-main>
</template>

<script>
import HeaderView from '../components/HeaderView'
import UserInformationView from './UserInformationView'
import EditDeleteMenuView from "../components/EditDeleteMenuView"
import DeleteVerifyDialogView from "../components/DeleteVerifyDialogView"

export default {
    components: {
        HeaderView,
        UserInformationView,
        EditDeleteMenuView,
        DeleteVerifyDialogView,
    },
    data() {
        return {
            // detail info dialog
            infoDialog: false,
            editUserIndex: -1,
            editUserInfo: {
                id: 0,
                name: "",
                company_name: "",
                email: "",
                is_admin: false,
            },
            // delete dialog
            deleteDialog: false,
            deleteMessage: {title: this.$t('user.delete_dialog.title'), message: this.$t('user.delete_dialog.message'),},

            // data table setting
            search: '',
            headers: [
                { text: this.$t('user.table_header.name'), align: 'start',value: 'name'},
                { text: this.$t('user.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('user.table_header.email'), sortable: false, value: 'email' },
                { text: this.$t('user.table_header.is_admin'), sortable: false, value: 'is_admin' },
                { text: '', sortable: false, value: 'actions', align: 'right' },
            ],
            tableData: [
                // test data
                {
                    id: 1,
                    name: "aaaa",
                    company_name: "bbb company",
                    email: "admin@sample.com",
                    is_admin: true,
                }
            ],
        }
    },
    methods: {
        initialize() {
            this.editUserInfo={
                id: -1,
                name: "",
                company_name: "",
                email: "",
                is_admin: false,
            };
        },
        // information dialog event
        addUser() {
            this.initialize();
            this.$refs.infoDialog.setInfo(this.editUserInfo)
            this.infoDialog = true;
        },
        editUser(item) {
            this.editUserIndex = this.tableData.indexOf(item)
            this.editUserInfo = Object.assign({}, item)
            this.$refs.infoDialog.setInfo(this.editUserInfo)
            this.infoDialog = true;
        },
        saveInfo() {
            // save process
            if (this.editUserIndex > -1) {
                Object.assign(this.tableData[this.editUserIndex], this.editUserInfo)
            } else {
                this.tableData.push(this.editUserInfo)
            }
            this.closeInfoDialog();
        },
        closeInfoDialog() {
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
    }
}
</script>

<style lnag="sass">
</style>
