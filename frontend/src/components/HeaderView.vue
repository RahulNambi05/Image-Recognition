<template>
    <div>
        <v-app-bar app>
                <v-img
                    class="mr-2"
                    contain
                    max-height="50"
                    max-width="150"
                    :src="require('../assets/logo.svg')">
                </v-img>

                <v-btn
                    to="/aimodels"
                    text
                    width="150"
                    >
                    <v-icon left>
                        mdi-image-filter-center-focus-weak
                    </v-icon>
                    {{ $t('appbar.menus.aimodels')}}
                </v-btn>

                <v-btn
                    to="/users"
                    text
                    width="150"
                    v-show="this.user.is_staff"
                    >
                    <v-icon left>
                        mdi-account-group
                    </v-icon>
                    {{ $t('appbar.menus.users')}}
                </v-btn>

                <v-btn
                    to="/settings"
                    text
                    width="150"
                    v-show="this.user.is_superuser"
                    >
                    <v-icon left>
                      mdi-cog
                    </v-icon>
                    {{ $t('appbar.menus.system_settings')}}
                </v-btn>

                <v-spacer></v-spacer>

                <div class="align-self-center">
                    <v-btn
                        icon
                        @click="toggleDarkTheme()"
                        >
                        <v-icon>{{ icon }}</v-icon>
                        </v-btn>
                </div>
                {{ this.user.last_name }} {{ this.user.first_name }}
                <v-menu offset-y>
                    <template v-slot:activator="{ on, attrs }">

                        <v-icon
                            class="mr-1"
                            v-bind="attrs"
                            v-on="on">
                                mdi-chevron-down
                        </v-icon>

                    </template>

                    <v-list>
                        <v-list-item link @click="openProfile">
                            <v-icon left>
                                mdi-account-circle-outline
                            </v-icon>
                            <v-list-item-title>{{ $t('appbar.menus.profile') }}</v-list-item-title>
                        </v-list-item>
                        <v-divider></v-divider>
                        <v-list-item link @click="logout">
                            <v-icon left>
                                mdi-logout
                            </v-icon>
                            <v-list-item-title>{{ $t('common.logout') }}</v-list-item-title>
                        </v-list-item>
                    </v-list>
                </v-menu>

        </v-app-bar>
        <!-- user information dialog -->
        <UserInformationView
            ref="infoDialog"
            :userInfo="infoDialog"
            :editItem.sync="user"
            @saveInfo="saveInfo"
            @closeInfo="closeInfoDialog"
        ></UserInformationView>
        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </div>
</template>

<script>
import UserInformationView from '../components//UserInformationView'
import SnackView from '../components/SnackView'

export default {
    components: {
        UserInformationView,
        SnackView,
    },
    data() {
        return {
            user: {},
            icon: "mdi-theme-light-dark",
            infoDialog: false,
        }
    },
    methods: {
        logout() {
            console.log('logout');

            // logout, redirect to login page
            this.$store.dispatch('logOut')
                .then(res => {
                    console.log(res);
                    this.$router.push({ name: 'login' });
                })
                .catch(err => {
                    console.log(err);
                })
        },
        toggleDarkTheme() {
            this.$vuetify.theme.dark = !this.$vuetify.theme.dark;
            localStorage.setItem("theme", this.$vuetify.theme.dark);
        },
        openProfile() {
            this.$refs.infoDialog.setInfo(this.user);
            this.$refs.infoDialog.tab = 0;
            this.$refs.infoDialog.staffBtn_invalid = true;
            this.infoDialog = true;
        },
        saveInfo() {
            // save process
            this.$store.dispatch('updateUser', { id:this.user.id, data:this.user })
                .then(res => {
                    this.$refs.snackView.showSuccess(this.$t('common.success_update'));
                    this.closeInfoDialog();
                    console.log(res);
                })
                .catch(err => {
                    this.$refs.snackView.showError(err.request.response);
                    console.log(err);
                })
        },
        closeInfoDialog() {
            this.infoDialog = false;
        },
    },
    created: function() {
        this.user = this.$store.getters.loggedInUser;
    }
}
</script>
