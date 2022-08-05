<template>
    <div>
        <v-app-bar app>
                <v-img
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
                        mdi-pencil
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
                        <v-list-item link>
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
    </div>
</template>

<script>
export default {
    components: {
    },
    data() {
        return {
            user: {}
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
    },
    created: function() {
        this.user = this.$store.getters.loggedInUser;
    }
}
</script>
