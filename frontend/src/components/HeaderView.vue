<template>
    <div>
        <v-app-bar app color="white">
                <v-img
                    contain
                    max-height="50"
                    max-width="150"
                    :src="require('../assets/logo.svg')">
                </v-img>

                <v-btn
                    to="/aimodels"
                    text
                    width="120"
                    >
                    {{ $t('appbar.menus.aimodels')}}
                </v-btn>

                <v-btn
                    to="/users"
                    text
                    width="120"
                    v-show="this.user.is_staff"
                    >
                    {{ $t('appbar.menus.users')}}
                </v-btn>

                <v-btn
                    to="/contracts"
                    text
                    width="120"
                    v-show="this.user.is_superuser"
                    >
                    {{ $t('appbar.menus.system_settings')}}
                </v-btn>

                <v-spacer></v-spacer>

                {{ this.user.name }}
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
                            <v-list-item-title>{{ $t('appbar.menus.profile') }}</v-list-item-title>
                        </v-list-item>
                        <v-divider></v-divider>
                        <v-list-item link @click="logout">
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
