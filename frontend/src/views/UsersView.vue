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

                <!-- contract information dialog -->
                <UserInformationView
                    :userInfo="infoDialog"
                    @saveInfo="saveInfo"
                    @closeInfo="closeInfo"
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
        </v-container>
    </v-main>
</template>

<script>
import HeaderView from '../components/HeaderView'
import UserInformationView from './UserInformationView'

export default {
    components: {
        HeaderView,
        UserInformationView,
    },
    data()  {
        return {
            infoDialog: false,
            // data table setting
            search: '',
            headers: [
                { text: this.$t('user.table_header.name'), align: 'start',value: 'name'},
                { text: this.$t('user.table_header.company_name'), sortable: false, value: 'company_name' },
                { text: this.$t('user.table_header.email'), sortable: false, value: 'email' },
                { text: this.$t('user.table_header.is_admin'), sortable: false, value: 'is_admin' },
                { text: '', sortable: false, value: 'actions' },
            ],
            tableData: [],
        }
    },
    methods: {
        // information dialog event
        addUser() {
            this.infoDialog = true;
        },
        saveInfo() {
            this.closeInfo();
        },
        closeInfo() {
            this.infoDialog = false;
        },
    }
}
</script>

<style lnag="sass">
</style>
