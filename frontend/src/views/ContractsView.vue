<template>
    <v-sheet elevation="2" min-height="80vh" rounded="lg">
        <v-col>
            <v-btn color="primary" dark v-on:click="addContract">
                {{ $t('common.create') }}
            </v-btn>
        </v-col>

        <!-- contract information dialog -->
        <ContractInformationView
            :contractInfo="infoDialog"
            @saveInfo="saveInfo"
            @closeInfo="closeInfoDialog"
        ></ContractInformationView>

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
                    <template v-slot:[`item.actions`]="{ item }">
                        <EditDeleteMenuView
                            @editItem="editContract(item)"
                            @deleteItem="deleteConfirm(item)"
                        ></EditDeleteMenuView>
                    </template>
                </v-data-table>
            </v-card>
        </v-col>
        <DeleteVerifyDialogView
            :title="deleteMessage.title"
            :message="deleteMessage.message"
            :isOpen="deleteDialog"
            @deleteItem="deleteContract"
            @closeDelete="closeDeleteDialog"
        >
        </DeleteVerifyDialogView>
    </v-sheet>
</template>

<script>
import ContractInformationView from './ContractInformationView'
import EditDeleteMenuView from "../components/EditDeleteMenuView"
import DeleteVerifyDialogView from "../components/DeleteVerifyDialogView"

export default {
    name: 'Contracts',
    components: {
        ContractInformationView,
        EditDeleteMenuView,
        DeleteVerifyDialogView,
    },
    data()  {
        return {
           // detail info dialog
            infoDialog: false,
            editItemIndex: 0,
            editItem: {
                id: 1,
                created_at: "",
                company_name: "",
                company_name_kana: "",
                user_max: 5,
                ai_model_max: 5,
            },
            // delete dialog
            deleteDialog: false,
            deleteMessage: {title: this.$t('contract.delete_dialog.title'), message: this.$t('contract.delete_dialog.message'),},

            addBtnText:this.$t('common.create'),
            // data table setting
            search: '',
            headers: [
                { text: this.$t('contract.table_header.contract_date'), align: 'start',value: 'created_at'},
                { text: this.$t('contract.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('contract.table_header.kana'), sortable: false, value: 'company_name_kana' },
                { text: this.$t('contract.table_header.user_num'), sortable: false, value: 'user_max' },
                { text: this.$t('contract.table_header.model_num'), sortable: false, value: 'ai_model_max' },
                { text: '', sortable: false, value: 'actions' },
            ],
            tableData: [
                // test data
                {
                    id: 1,
                    created_at: "2022-07-25 12:00:00",
                    company_name: "bbbcompany",
                    company_name_kana: "bbb株式会社",
                    user_max: 5,
                    ai_model_max: 5,
                },
            ],
        }
    },
    methods: {
        // information dialog event
        addContract() {
            this.infoDialog = true;
        },
        editContract() {
            this.infoDialog = true;
        },
        saveInfo() {
            // save process
            this.closeInfoDialog();
        },
        closeInfoDialog() {
            this.infoDialog = false;
        },

        deleteContract() {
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
