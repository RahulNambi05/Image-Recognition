<template>
    <div>
        <v-sheet elevation="2" min-height="80vh" rounded="lg">
            <v-col>
                <v-dialog v-model="dialogDelete" max-width="500px">
                    <template v-slot:activator="{ on, attrs }">
                        <v-btn color="error" dark v-bind="attrs" v-on="on">
                            {{deleteBtnText}}
                        </v-btn>
                    </template>
                    <!-- delete vrify dialog -->
                    <DeleteVerifyDialogView
                    :title="deleteMessage.title"
                    :message="deleteMessage.message"
                    @deleteItem="deleteItem"
                    @closeDelete="closeDelete"
                    ></DeleteVerifyDialogView>
                </v-dialog>
            </v-col>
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
                        :items="desserts"
                        :search="search"
                        :single-select="singleSelect"
                        item-key="date"
                        show-select
                        class="elevation-1"
                    >
                    </v-data-table>
                </v-card>
            </v-col>
        </v-sheet>
    </div>
</template>

<script>
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'

export default {
    components: {
        DeleteVerifyDialogView,
    },
    name: 'Logs',
    data()  {
        return {
            deleteBtnText: this.$t('common.delete'),
            // delete dialog
            dialogDelete: false,
            deleteMessage: {title: this.$t('log.delete_dialog.title'), message: this.$t('log.delete_dialog.message'),},
            // data table setting
            editedIndex: -1,
            search: '',
            singleSelect: false,
            headers: [
                { text: this.$t('log.table_header.date'), align: 'start', value: 'date' },
                { text: this.$t('log.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('log.table_header.user_name'), sortable: false, value: 'cuser_name' },
                { text: this.$t('log.table_header.display'), sortable: false, value: 'display' },
                { text: this.$t('log.table_header.function'), sortable: false, value: 'function' },
                { text: this.$t('log.table_header.detail'), sortable: false, value: 'detail' },
            ],
        }
    },

    methods: {
        deleteItem () {
            this.closeDelete();
        },
        closeDelete () {
            this.dialogDelete = false
        },
    }
}
</script>

<style lnag="sass">
</style>
