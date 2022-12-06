<template>
    <v-sheet elevation="2" min-height="85vh" rounded="lg">
        <v-col>
            <v-btn
                color="primary"
                v-on:click="addContract"
                :loading="is_loading_contracts"
            >
                <v-icon>
                    mdi-new-box
                </v-icon>
                {{ $t('common.create') }}
            </v-btn>
        </v-col>

        <!-- contract information dialog -->
        <ContractInformationView
            ref="infoDialog"
            @onSuccessUpdateContract="onSuccessUpdateContract"
            @onFailedUpdateContract="onFailedUpdateContract"
            @onSuccessCreateContract="onSuccessCreateContract"
            @onFailedCreateContract="onFailedCreateContract"
        ></ContractInformationView>

        <v-col>
            <v-card
                class="mx-auto"
                outlined
                :disabled="is_loading_contracts"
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
                    class="elevation-1"
                    style="cursor: pointer"
                    @click:row="editContract"
                    :hide-default-footer="true"
                    :items-per-page="this.$dataTableItemsPerPage"
                    :loading="is_loading_contracts"
                >
                    <!-- active -->
                    <template v-slot:[`item.is_active`]="{ item }">
                        <v-chip
                            v-if="item.is_active==true"
                            class="ma-2"
                            color="green"
                            text-color="white"
                        >
                        {{ $t('contract.active')}}
                        </v-chip>
                        <v-chip
                            v-if="item.is_active==false"
                            class="ma-2"
                            color="red"
                            text-color="white"
                        >
                        {{ $t('contract.not_active') }}
                        </v-chip>
                    </template>
                    <!-- contract date -->
                    <template v-slot:[`item.created_at`]="{ item }">
                        {{ formatDate(item.created_at) }}
                    </template>
                    <!-- set icon for edit or delete -->
                    <template v-slot:[`item.actions`]="{ item }">
                        <EditDeleteMenuView
                            @editItem="editContract(item)"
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
import { mapState } from 'vuex'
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
    computed: {
        ...mapState({
            contracts: state => state.account.contracts.results,
            contract_count: state => state.account.contracts.count,
        }),
        page_count: function() {
            return this.$Utils.calcPageCount(this.contract_count);
        },
    },
    mounted: function () {
        document.title = this.$t('appbar.menus.contracts')
    },
    data()  {
        return {
           // detail info dialog
            editContractIndex: -1,
            // delete dialog
            deleteDialog: false,
            deleteMessage: {title: this.$t('contract.delete_dialog.title'), message: this.$t('contract.delete_dialog.message'),},
            // data table setting
            search: '',
            headers: [
                { text: this.$t('contract.table_header.is_active'), align: 'start',value: 'is_active'},
                { text: this.$t('contract.table_header.contract_date'), align: 'start',value: 'created_at'},
                { text: this.$t('contract.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('contract.table_header.kana'), sortable: false, value: 'company_name_kana' },
                { text: this.$t('contract.table_header.user_num'), sortable: false, value: 'user_max' },
                { text: this.$t('contract.table_header.model_num'), sortable: false, value: 'ai_model_max' },
                { text: '', sortable: false, value: 'actions', align: 'right' },
            ],
            editContractInfo: {},
            page: 1,
            is_loading_contracts: false,
        }
    },
    methods: {
        initialize() {
            this.editContractInfo={
                id: '',
                created_at: '',
                company_name: '',
                company_name_kana: '',
                user_max: 5,
                ai_model_max: 5,
                is_active: true,
                rf_api_key:'',
            };
        },
        async fetchContracts() {
            this.is_loading_contracts = true
            try {
                const res = await this.$store.dispatch('fetchContracts', {page: this.page, search: this.search});
                console.log(res);
            } catch(err) {
                console.log(err);
            } finally {
                this.is_loading_contracts = false
            }
        },
        // information dialog event
        addContract() {
            this.initialize();
            this.openInfoDialog();
        },
        editContract(item) {
            this.editContractInfo = Object.assign({}, item);
            this.openInfoDialog();
        },
        openInfoDialog() {
            this.$refs.infoDialog.setInfo(this.editContractInfo)
            this.$refs.infoDialog.showDialog(true)
        },
        closeInfoDialog() {
            this.$refs.infoDialog.showDialog(false)
        },

        // contract detail dialog response
        onSuccessUpdateContract(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'));
            console.log(res)
        },
        onFailedUpdateContract(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },
        onSuccessCreateContract(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_create'));
            this.page = 1;
            console.log(res)
        },
        onFailedCreateContract(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },

        async deleteContract() {
            try {
                // delete process
                const res = await this.$store.dispatch('deleteContract', this.editContractInfo.id);
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.fetchContracts();
                this.closeDeleteDialog();
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(err.request.response);
                console.log(err);
            }
        },
        deleteConfirm(item) {
            this.editContractIndex = this.contracts.indexOf(item);
            this.editContractInfo = Object.assign({}, item);
            this.deleteDialog = true;
        },
        closeDeleteDialog() {
            this.deleteDialog = false;
        },
        formatDate(date) {
            return dateString(date);
        },
    },
    watch: {
        page: function() {
            this.fetchContracts();
        },
        search: function() {
           this.page = 1;
           this.fetchContracts();
        },
        page_count: function() {
            if(0 < this.page_count && this.page_count < this.page) {
                this.page = this.page_count;
            }
        },
    },
    created: function() {
        this.fetchContracts();
    },
}
</script>

<style lnag="sass">
</style>
