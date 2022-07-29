<template>
    <v-dialog :value="contractInfo" max-width="500px" @click:outside="closeInfo">
        <v-card
            elevation="2"
            rounded="lg"
        >
            <!-- title -->
            <v-card-title class="text-h5 font-weight-bold white--text primary">
                {{ $t('contract.info') }}
            </v-card-title>
            <v-tabs
                v-model="tab"
                background-color="white"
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
                    <v-card flat  height="17rem">
                        <v-card-text>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        single-line
                                        :label="$t('contract.table_header.company_name')"
                                        outlined
                                        class="ma-2"
                                    ></v-text-field>
                                    <v-text-field
                                        single-line
                                        :label="$t('contract.company_name_kana')"
                                        outlined
                                        class="ma-2"
                                    ></v-text-field>
                                </v-row>
                            </v-col>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        single-line
                                        :label="$t('contract.table_header.model_num')"
                                        outlined
                                        class="ma-2"
                                    ></v-text-field>
                                    <v-text-field
                                        single-line
                                        :label="$t('contract.table_header.user_num')"
                                        outlined
                                        class="ma-2"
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
                    <v-card flat height="17rem">
                        <v-card-text>
                            <v-col cols="6">
                                <v-row>
                                    <v-text-field
                                        single-line
                                        :label="$t('contract.rf_api_key')"
                                        outlined
                                        class="ma-2"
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
                    <v-card flat height="17rem">
                        <v-card-text>
                            <v-btn color="primary" dark v-on:click="addContract" class="mb-2">
                                {{ $t('common.create') }}
                            </v-btn>
                            <v-data-table
                                :headers="headers"
                                :items="tableData"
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
                        </v-card-text>
                    </v-card>
                </v-tab-item>
            </v-tabs-items>
            <!-- right justified -->
            <v-divider></v-divider>
                <v-card-actions class="pa-4">
                <v-switch
                    flat
                    :label="$t('common.valid')"
                    color="primary"
                    hide-details
                    v-if="tab == 0"
                    class="pa-0 ma-0"
                ></v-switch>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="saveInfo"> {{ $t('common.save') }} </v-btn>
                <v-btn outlined text @click="closeInfo"> {{ $t('common.close') }} </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>
export default {
    name: 'ContractInformationView',
    props: ['contractInfo'],
    data () {
        return {
            tabTransition: "fade",
            tab: 2,
            headers: [
                { text: this.$t('user.table_header.name'), align: 'start',value: 'name'},
                { text: this.$t('user.table_header.email'), sortable: false, value: 'email' },
                { text: this.$t('user.table_header.is_admin'), sortable: false, value: 'is_admin' },
                { text: '', sortable: false, value: 'actions' },
            ],
            ContractInfo: [],
        }
    },
    methods: {
        saveInfo () {
            // send save event to parent
            this.$emit('saveInfo');
        },
        closeInfo () {
            // send close event to parent
            this.$emit('closeInfo');
        },
    }
}
</script>

<style lnag="sass">

</style>