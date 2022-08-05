<template>
    <v-dialog :value="userInfo" max-width="500px" persistent>
        <v-card
            elevation="2"
            rounded="lg"
        >
            <!-- title -->
            <v-card-title class="text-h5 font-weight-bold white--text primary">
                {{ $t('user.setting') }}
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
                {{ $t('user.certification') }}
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
                    <v-card flat  :min-height="tabMinHeight">
                        <v-card-text>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        :label="$t('user.last_name')"
                                        outlined
                                        class="ma-2"
                                        v-model="userData.last_name"
                                    ></v-text-field>
                                    <v-text-field
                                        :label="$t('user.first_name')"
                                        outlined
                                        class="ma-2"
                                        v-model="userData.first_name"
                                    ></v-text-field>
                                </v-row>
                            </v-col>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        :label="$t('user.table_header.email')"
                                        outlined
                                        class="ma-2"
                                        v-model="userData.email"
                                    ></v-text-field>
                                </v-row>
                            </v-col>
                            <v-col>
                                <v-switch
                                    flat
                                    :label="$t('user.admin')"
                                    color="primary"
                                    hide-details
                                    class="pa-0 ma-0"
                                    v-model="userData.is_staff"
                                ></v-switch>
                            </v-col>
                        </v-card-text>
                    </v-card>
                </v-tab-item>

                <!-- others tab-->
                <v-tab-item
                    key="1"
                    :transition="tabTransition"
                >
                    <v-card flat :min-height="tabMinHeight">
                        <v-card-text>
                            <v-col>
                                <v-row>
                                    <v-text-field
                                        :label="$t('common.password')"
                                        outlined
                                        class="ma-2"
                                        v-model="userData.password"
                                    ></v-text-field>
                                    <v-text-field
                                        :label="$t('common.password_confirm')"
                                        outlined
                                        class="ma-2"
                                    ></v-text-field>
                                </v-row>
                            </v-col>
                        </v-card-text>
                    </v-card>
                </v-tab-item>
            </v-tabs-items>
            <!-- right justified -->
            <v-divider></v-divider>
                <v-card-actions class="pa-4">
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="saveInfo"> {{ $t('common.save') }} </v-btn>
                <v-btn outlined text @click="closeInfo"> {{ $t('common.close') }} </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>

export default {
    name: 'UserInformationView',
    props: ['userInfo', 'editItem'],

    data () {
        return {
            // effect to display tab
            tabTransition: "fade",
            tabMinHeight: "18rem",
            // initialize tab index
            tab: 0,
            userData: this.editItem,
        }
    },

    methods: {
        setInfo(info) {
            // set information to display
            this.userData = info;
        },
        saveInfo() {
            // send save event to parent
            this.$emit('saveInfo');
        },
        closeInfo() {
            // send close event to parent
            this.$emit('closeInfo');
        },
    }
}
</script>

<style lnag="sass">

</style>