<template>
    <div>
        <!-- Header -->
        <HeaderView></HeaderView>
        <v-navigation-drawer app clipped :mini-variant="navigationDraw" :expand-on-hover="navigationDraw" permanent>
            <v-list dense>
                <v-subheader>
                    <v-btn icon >
                        <v-icon>mdi-cog</v-icon>
                    </v-btn>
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
            <v-container class="px-16" fluid>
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
        navigationDraw () {
            switch (this.$vuetify.breakpoint.name) {
                case 'xs': return true
                case 'sm': return true
                case 'md': return true
                case 'lg': return false
                case 'xl': return false
            }
            return false
        }
    },
    data()  {
        return {
            menus: [
                { text: this.$t('setting.contract'), icon: 'mdi-file-sign' },
                { text: this.$t('setting.log'), icon: 'mdi-clipboard-text-clock-outline' },
            ],
            selectedItem: 0,
        }
    },
}
</script>

<style lnag="sass">
</style>
