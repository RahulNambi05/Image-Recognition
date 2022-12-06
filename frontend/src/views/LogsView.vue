<template>
    <v-sheet elevation="2" min-height="85vh" rounded="lg">
        <v-col>
            <v-btn
                color="error"
                v-on:click="openDeleteDialog"
                :disabled="deleteBtnDisabled"
                :loading="is_loading_logs"
            >
                <v-icon>
                    mdi-delete
                </v-icon>
                {{deleteBtnText}}
            </v-btn>
        </v-col>
        <v-col>
            <v-card
                class="mx-auto"
                outlined
                :disabled="is_loading_logs"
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
                    v-model="selectItem"
                    :headers="headers"
                    :items="logs"
                    :single-select="singleSelect"
                    item-key="id"
                    show-select
                    class="elevation-1"
                    :hide-default-footer="true"
                    :items-per-page="this.$dataTableItemsPerPage"
                    :loading="is_loading_logs"
                >
                    <!-- log date -->
                    <template v-slot:[`item.date`]="{ item }">
                        {{ formatDate(item.date) }}
                    </template>
                    <!-- user autholity -->
                    <template v-slot:[`item.type`]="{ item }">
                        {{ $t(`log.types.${item.type}`) }}
                    </template>
                    <!-- カスタム ページャー-->
                    <template v-slot:footer>
                        <v-pagination
                            v-model="page"
                            :length="page_count"
                            :total-visible="10"
                        >
                        </v-pagination>
                    </template>
                </v-data-table>
            </v-card>
        </v-col>
        <!-- delete vrify dialog -->
        <DeleteVerifyDialogView
            :title="deleteMessage.title"
            :message="deleteMessage.message"
            :isOpen="deleteDialog"
            @deleteItem="deleteItem"
            @closeDelete="closeDeleteDialog"
        ></DeleteVerifyDialogView>
        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </v-sheet>
</template>

<script>
import { mapState } from 'vuex'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { dateTimeFormatString } from '../helper/datetime'
import SnackView from '../components/SnackView'

export default {
    components: {
        DeleteVerifyDialogView,
        SnackView,
    },
    computed: {
        ...mapState({
            logs: state => state.log.logs.results,
            log_count: state => state.log.logs.count,
        }),
        page_count: function() {
            return this.$Utils.calcPageCount(this.log_count);
        },
    },
    name: 'Logs',
    mounted: function () {
        document.title = this.$t('setting.log')
    },
    data()  {
        return {
            deleteBtnText: this.$t('common.delete'),
            deleteBtnDisabled: true,
            // delete dialog
            deleteDialog: false,
            deleteMessage: {title: this.$t('log.delete_dialog.title'), message: this.$t('log.delete_dialog.message'),},
            // data table setting
            search: '',
            singleSelect: false,
            headers: [
                { text: this.$t('log.table_header.date'), align: 'start', value: 'date' },
                { text: this.$t('log.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('log.table_header.user_name'), sortable: false, value: 'user_name' },
                { text: this.$t('log.table_header.display'), sortable: false, value: 'function' },
                { text: this.$t('log.table_header.type'), sortable: false, value: 'type' },
                { text: this.$t('log.table_header.detail'), sortable: false, value: 'detail' },
            ],
            page: 1,
            selectItem: [],
            is_loading_logs: false,
        }
    },
    methods: {
        async fetchLogs() {
            this.is_loading_logs = true
            try {
                this.pageCheck();
                const res = await this.$store.dispatch('fetchLogs', {page: this.page, search: this.search});
                console.log(res);
            } catch(err) {
                console.log(err);
            } finally {
                this.is_loading_logs = false
            }
        },
        // delete confirm dialog event
        openDeleteDialog() {
            this.deleteDialog = true;
        },
        closeDeleteDialog() {
            this.deleteDialog = false
        },
        async deleteItem() {
            try {
                // delete process
                let res = await this.$store.dispatch('deleteLogs', this.selectItem);
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'));
                this.closeDeleteDialog();
                this.selectItem = [];
                await this.fetchLogs();
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(err.request.response);
                console.log(err);
            }
        },
        formatDate(date) {
            return dateTimeFormatString(date);
        },
        pageCheck() {
            if(0 < this.page_count && this.page_count < this.page) {
                this.page = this.page_count;
            }
        }

    },
    watch: {
        page: function() {
            this.fetchLogs();
        },
        search: function() {
            this.page = 1;
            this.fetchLogs();
        },
        selectItem: function() {
            if(0 < this.selectItem.length) {
                this.deleteBtnDisabled = false;
            }
            else {
                this.deleteBtnDisabled = true;
            }
        }
    },
    created: function() {
        this.fetchLogs();
    }
}
</script>

<style lnag="sass">
</style>
