<template>
    <div>
        <v-sheet elevation="2" min-height="80vh" rounded="lg">
            <v-col>
                <v-btn color="primary" dark>
                    {{ addBtnText }}
                </v-btn>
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
                        class="elevation-1"
                    >
                        <template v-slot:[`item.actions`]="{ item }">
                            <v-icon
                                small
                                class="mr-2"
                                @click="editItem(item)"
                            >
                                mdi-dots-horizontal
                            </v-icon>
                        </template>
                    </v-data-table>
                </v-card>
            </v-col>
        </v-sheet>
    </div>
</template>

<script>
export default {
    name: 'Contracts',
    data()  {
        return {
            addBtnText:this.$t('common.create'),
            // data table setting
            search: '',
            headers: [
                { text: this.$t('contract.table_header.contract_date'), align: 'start',value: 'created_at'},
                { text: this.$t('contract.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('contract.table_header.company_name_kana'), sortable: false, value: 'company_name_kana' },
                { text: this.$t('contract.table_header.user_num'), sortable: false, value: 'user_max' },
                { text: this.$t('contract.table_header.model_num'), sortable: false, value: 'ai_model_max' },
                { text: '', sortable: false, value: 'actions' },
            ],
        }
    }
}
</script>

<style lnag="sass">
</style>
