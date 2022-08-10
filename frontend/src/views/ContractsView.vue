<template>
    <v-sheet elevation="2" min-height="85vh" rounded="lg">
        <v-col>
            <v-btn color="primary" dark v-on:click="addContract">
                {{ $t('common.create') }}
            </v-btn>
        </v-col>

        <!-- contract information dialog -->
        <ContractInformationView
            ref="infoDialog"
            :contractInfo="infoDialog"
            :editItem.sync="editContractInfo"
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
                    :items="contracts"
                    :search="search"
                    class="elevation-1"
                    style="cursor: pointer"
                    @click:row="editContract"
                >
                    <!-- contract date -->
                    <template v-slot:[`item.created_at`]="{ item }">
                        {{ formtDatte(item.created_at) }}
                    </template>
                    <!-- set icon for edit or delete -->
                    <template v-slot:[`item.actions`]="{ item }">
                        <EditDeleteMenuView
                            @editItem="editContract(item)"
                            @deleteItem="deleteConfirm(item)"
                        ></EditDeleteMenuView>
                    </template>
                </v-data-table>
            </v-card>
        </v-col>
        <!-- delete verify daialog -->
        <DeleteVerifyDialogView
            :title="deleteMessage.title"
            :message="deleteMessage.message"
            :isOpen="deleteDialog"
            @deleteItem="deleteContract"
            @closeDelete="closeDeleteDialog"
        >
        </DeleteVerifyDialogView>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </v-sheet>
</template>

<script>
import ContractInformationView from '../components//ContractInformationView'
import EditDeleteMenuView from '../components/EditDeleteMenuView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { dateString } from '../helper/datetime'
import SnackView from '../components/SnackView'

export default {
    name: 'Contracts',
    components: {
        ContractInformationView,
        EditDeleteMenuView,
        DeleteVerifyDialogView,
        SnackView,
    },
    data()  {
        return {
           // detail info dialog
            infoDialog: false,
            editContractIndex: -1,
            // delete dialog
            deleteDialog: false,
            deleteMessage: {title: this.$t('contract.delete_dialog.title'), message: this.$t('contract.delete_dialog.message'),},
            // data table setting
            search: '',
            headers: [
                { text: this.$t('contract.table_header.contract_date'), align: 'start',value: 'created_at'},
                { text: this.$t('contract.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('contract.table_header.kana'), sortable: false, value: 'company_name_kana' },
                { text: this.$t('contract.table_header.user_num'), sortable: false, value: 'user_max' },
                { text: this.$t('contract.table_header.model_num'), sortable: false, value: 'ai_model_max' },
                { text: '', sortable: false, value: 'actions', align: 'right' },
            ],
            contracts: [],
            editContractInfo: {},
        }
    },
    methods: {
        initialize() {
            this.editContractIndex = -1;
            this.editContractInfo={
                id: '',
                created_at: '',
                company_name: '',
                company_name_kana: '',
                user_max: 5,
                ai_model_max: 5,
            };
        },
        // information dialog event
        addContract() {
            this.initialize();
            this.openInfoDialog();
        },
        editContract(item) {
            this.editContractIndex = this.contracts.indexOf(item);
            this.editContractInfo = Object.assign({}, item);
            this.openInfoDialog();
        },
        saveInfo() {
            // save process
            if (this.editContractIndex > -1) {
                this.$store.dispatch('updateContract', { id:this.editContractInfo.id, data:this.editContractInfo})
                    .then(res => {
                        Object.assign(this.contracts[this.editContractIndex], this.editContractInfo);
                        this.$refs.snackView.showSuccess(this.$t('common.success_update'));
                        this.closeInfoDialog();
                        console.log(res);
                    })
                    .catch(err => {
                        this.$refs.snackView.showError(err.request.response);
                        console.log(err);
                    })
            } else {
                this.$store.dispatch('createContract', this.editContractInfo)
                    .then(res => {
                        this.contracts.push(res.data);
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
            this.$refs.infoDialog.setInfo(this.editContractInfo)
            this.$refs.infoDialog.tab = 0;
            this.infoDialog = true;
        },
        closeInfoDialog() {
            this.infoDialog = false;
        },

        deleteContract() {
            // delete process
            this.$store.dispatch('deleteContract', this.editContractInfo.id)
                .then(res => {
                    this.contracts.splice(this.editContractIndex, 1)
                    this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                    this.closeDeleteDialog();
                    console.log(res);
                })
                .catch(err => {
                    this.$refs.snackView.showError(err.request.response)
                    console.log(err);
                })
        },
        deleteConfirm(item) {
            this.editContractIndex = this.contracts.indexOf(item)
            this.editContractInfo = Object.assign({}, item)
            this.deleteDialog = true;
        },
        closeDeleteDialog() {
            this.deleteDialog = false;
        },
        formtDatte(date) {
            return dateString(date);
        },
    },

    created: function() {
        this.$store.dispatch('fetchContracts')
            .then(res => {
                this.contracts = res.data.results;
                console.log(res);
            })
            .catch(err => {
                console.log(err);
            })
    },
}
</script>

<style lnag="sass">
</style>
