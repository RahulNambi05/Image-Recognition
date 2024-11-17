<template>
    <div>
        <v-app-bar app clipped-left>

            <v-app-bar-nav-icon
                v-show="showMenuButton"
                @click="onNavigationMenuButton">
            </v-app-bar-nav-icon>

            <!-- アイコン -->
            <v-toolbar-title>
                <router-link
                    to="/buildings">
                    <v-img
                        class="mr-2"
                        contain
                        max-height="50"
                        max-width="150"
                        :src="require('../assets/logo.svg')">
                    </v-img>
                </router-link>
            </v-toolbar-title>

            <v-divider vertical class="mx-4"></v-divider>
            <!-- 物件 -->
            <v-btn
                to="/buildings"
                text
                width="150"
                >
                <v-icon left>
                    mdi-office-building-outline
                </v-icon>
                {{ $t('appbar.menus.buildings')}}
            </v-btn>

            <v-divider
                v-show="this.user.is_staff"
                vertical
                class="mx-4">
            </v-divider>

            <!--AIモデル -->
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

            <v-divider
                v-show="this.user.is_staff"
                vertical
                class="mx-4">
            </v-divider>

            <!-- 利用者 -->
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

            <v-divider
                v-show="this.user.is_superuser"
                vertical
                class="mx-4">
            </v-divider>

            <!-- 設定 -->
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

            <!-- ユーザー情報 -->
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
            ref="profileDialog"
            @onSuccessUpdateUser="onSuccessUpdateUser"
            @onFailedUpdateUser="onFailedUpdateUser"
        ></UserInformationView>
        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </div>
</template>

<script>
import { mapState } from 'vuex'
import UserInformationView from '../components//UserInformationView'
import SnackView from '../components/SnackView'

export default {
    props: {
        showMenuButton: {
            type: Boolean,
            default: false
        },
    },
    components: {
        UserInformationView,
        SnackView,
    },
    computed: {
        ...mapState({
            user: state => state.account.loggedInUser,
        }),
    },
    data() {
        return {
            icon: "mdi-theme-light-dark",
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
            let loginUser = Object.assign({}, this.user);
            this.$refs.profileDialog.setInfo(loginUser);
            this.$refs.profileDialog.isProfileView = true;
            this.$refs.profileDialog.showDialog(true);
        },
        // user profile dialog response
        onSuccessUpdateUser(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'));
            console.log(res)
        },
        onFailedUpdateUser(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },
        onNavigationMenuButton() {
            this.$emit('onNavigationMenuButton');
        }
    },
}
</script>
