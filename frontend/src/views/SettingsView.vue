<template>
    <div>
        <!-- Header -->
        <HeaderView
            :showMenuButton = "true"
            @onNavigationMenuButton="onNavigationMenuButton">
        </HeaderView>

        <v-navigation-drawer
            v-model="drawer"
            app
            clipped
            mini-variant
            expand-on-hover>
            <v-list>
                <v-subheader>
                    <v-icon>mdi-cog</v-icon>
                    <v-list-item-title>
                        {{ $t('appbar.menus.system_settings') }}
                    </v-list-item-title>
                </v-subheader>
                <v-divider></v-divider>
                <v-list-item-group
                    v-model="selectedItem"
                    mandatory
                    color="primary"
                >
                    <v-list-item
                        v-for="(menu, i) in menus"
                        :key="i"
                    >
                        <v-list-item-icon>
                            <v-icon v-text="menu.icon"></v-icon>
                        </v-list-item-icon>
                        <v-list-item-content>
                            <v-list-item-title v-text="menu.text"></v-list-item-title>
                        </v-list-item-content>
                    </v-list-item>
                </v-list-item-group>
            </v-list>
        </v-navigation-drawer>
        <v-main>
            <v-container class="px-4" fluid>
                <!-- contract list -->
                <ContractsView v-if="selectedItem == 0"></ContractsView>
                <!-- log list -->
                <LogsView v-if="selectedItem == 1"></LogsView>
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
    computed: {
    },
    mounted: function () {
        document.title = this.$t('appbar.menus.system_settings')
    },
    data()  {
        return {
            drawer: true,
            menus: [
                { text: this.$t('setting.contract'), icon: 'mdi-file-sign' },
                { text: this.$t('setting.log'), icon: 'mdi-clipboard-text-clock-outline' },
            ],
            selectedItem: 0,
        }
    },
    methods: {
        /**
         * メニューボタン押下
         */
         onNavigationMenuButton() {
            this.drawer = true
        },
    },
}
</script>

<style lnag="sass">
</style>
