<template>
    <v-main class="grey lighten-3">

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container
            fluid
            >
            <v-row>
                <v-col>
                <!-- 新規作成ボタン -->
                    <v-btn
                        color="primary"
                        @click="onCreateAiModelButton"
                        >
                        {{ $t('common.create')}}
                    </v-btn>
                </v-col>
                <v-col
                    justify="end"
                    >
                <!-- お気に入りのみ -->
                <v-switch
                    inset
                    v-model="only_favorite"
                    :label="$t('common.only_favorite')"
                ></v-switch>
                </v-col>
            </v-row>
            <v-sheet
                scrollable
                class="mt-2 pa-1 d-flex flex-wrap justify-center"
                elevation="2"
                min-height="40vh"
                rounded="lg"
                >
                <!-- AIモデル -->
                <v-card
                    class="ma-2 justify-space-between"
                    v-for="(aimodel, i) in aimodels.results"
                    :key="i"
                    max-width="400"
                    min-width="400"
                    >
                    <div class="d-flex flex-no-wrap justify-space-between">
                        <v-avatar
                            class="ma-3"
                            size="125"
                            >
                        <v-img
                            :src="aimodel.thumbnail"></v-img>
                        </v-avatar>
                        <div>
                            <v-card-title
                                class="text-h5"
                                v-text="aimodel.name"
                            >
                            </v-card-title>
                            <v-card-subtitle>
                                {{ dateTimeString(aimodel.updated_at) }}
                            </v-card-subtitle>

                            <v-card-actions>
                                <v-spacer></v-spacer>
                                <v-btn
                                    icon
                                    @click="onFavoriteAiModelButton(i)"
                                    >
                                    <v-icon color="orange">
                                        mdi-star
                                    </v-icon>
                                </v-btn>
                                <v-menu offset-y>
                                    <template v-slot:activator="{ on, attrs }">
                                        <v-btn
                                            icon
                                            v-bind="attrs"
                                            v-on="on">
                                            <v-icon>
                                                mdi-dots-horizontal
                                            </v-icon>
                                        </v-btn>
                                    </template>
                                    <v-list>
                                        <v-list-item link @click.prevent="onEditAiModelButton(i)">
                                            <v-icon left>
                                                mdi-pencil
                                            </v-icon>
                                            <v-list-item-title>{{ $t('common.edit') }}</v-list-item-title>
                                        </v-list-item>
                                        <v-divider></v-divider>
                                        <v-list-item link @click.prevent="onDeleteAiModelButton(i)">
                                            <v-icon left>
                                                mdi-delete
                                            </v-icon>
                                            <v-list-item-title>{{ $t('common.delete') }}</v-list-item-title>
                                        </v-list-item>
                                    </v-list>
                                </v-menu>
                            </v-card-actions>
                        </div>
                    </div>
                </v-card>
            </v-sheet>
            <v-text>{{ $t('common.recent_activities')}}</v-text>
            <v-sheet
                class="mt-2"
                elevation="2"
                min-height="50vh"
                rounded="lg">
                <!--  -->
            </v-sheet>
        </v-container>
    </v-main>
</template>

<script>
import HeaderView from '../components/HeaderView'
import { mapState } from 'vuex'
import { dateTimeString } from '../helper/datetime'

export default {
    components: {
        HeaderView,
    },
    computed: {
        ...mapState({
            aimodels: state => state.aimodel.aimodels
        })
    },
    data: () => ({
        only_favorite: false,
    }),
    mounted : function(){
        this.$store.dispatch('fetchAiModels')
        .then(res => {
            console.log(res);
        })
        .catch(err => {
            console.log(err);
        })
    },
    methods: {
        onCreateAiModelButton() {
            console.log("create new ai model")
        },
        onFavoriteAiModelButton(index) {
            console.log(index)
        },
        onEditAiModelButton(index) {
            console.log(index)
        },
        onDeleteAiModelButton(index) {
            console.log(index)
        },
        dateTimeString(datetime) {
            return this.$t('common.updated_at') + ": " +  dateTimeString(datetime)
        }
    }
}
</script>

<style lnag="sass">
</style>
