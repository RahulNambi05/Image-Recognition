<template>
    <div>
        <v-main class="grey lighten-3">
        <!-- Header -->
        <HeaderView></HeaderView>
            <v-container fluid>
                <v-row>
                    <!-- left side menu -->
                    <v-col cols="2" xl="2" lg="2" md="2" sm="2" xs="2">
                        <v-sheet elevation="2" min-height="70vh" rounded="lg">
                            <v-list dense>
                                <v-subheader>{{ $t('appbar.menus.system_settings') }}</v-subheader>
                                <v-list-item-group
                                    v-model="selectedItem"
                                    color="primary"
                                >
                                    <v-list-item
                                        v-for="(menu, i) in menues"
                                        :key="i"
                                    >
                                        <v-list-item-icon>
                                            <v-icon v-text="menu.icon"></v-icon>
                                        </v-list-item-icon>
                                        <v-list-item-content>
                                            <v-list-item-title v-text="menu.text" @click="changePage(menu.page)"></v-list-item-title>
                                        </v-list-item-content>
                                    </v-list-item>
                                </v-list-item-group>
                            </v-list>
                        </v-sheet>
                    </v-col>
                    <!-- main display -->
                    <v-col cols="10" xl="10" lg="10" md="10" sm="10" xs="10">
                        <!-- contract list -->
                        <ContractsView v-if="page == 'contracts'"></ContractsView>
                        <!-- log list -->
                        <LogsView v-if="page == 'logs'"></LogsView>
                    </v-col>
                </v-row>
            </v-container>
        </v-main>
    </div>
</template>

<script>
import HeaderView from '../components/HeaderView'
import ContractsView from './ContractsView'
import LogsView from './LogsView'

export default {
    components: {
        HeaderView,
        ContractsView,
        LogsView,
    },
    name: 'Settings',

    data()  {
        return {
            menues: [
                { text: this.$t('setting.contract'), page:'contracts', icon: 'mdi-file-sign' },
                { text: this.$t('setting.log'), page:'logs', icon: 'mdi-clipboard-text-clock-outline' },
            ],
            selectedItem: 0,
            page: 'contracts',
        }
    },

    methods: {
        changePage(name) {
            this.page = name;
        }
    }
}
</script>

<style lnag="sass">
</style>
