<template>
    <v-main>

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container class="px-16" fluid>
            <div class="d-flex" flat>
                <!-- 新規作成ボタン -->
                <div class="align-self-center">
                    <v-btn
                        color="primary"
                        @click="onCreateAiModelButton"
                        >
                        {{ $t('common.create')}}
                    </v-btn>
                </div>
                <!-- お気に入りのみ -->
                <div flat class="ml-auto">
                    <v-switch
                        inset
                        v-model="only_favorite"
                        :label="$t('common.only_favorite')"
                    ></v-switch>
                </div>
            </div>
            <div class="mt-5">
            {{ $t('common.ai_model_list')}}
            </div>
            <v-card
                class="mt-2 d-flex flex-wrap justify-center"
                >
                <!-- AIモデル -->
                <v-card
                    class="ma-2 justify-space-between"
                    v-for="(aimodel, i) in aimodels"
                    :key="i"
                    >
                    <div class="d-flex flex-no-wrap justify-space-between">

                        <div v-if="aimodel.thumbnail">
                            <v-avatar
                                class="ma-3"
                                size="125"
                                >
                                <v-img :src="aimodel.thumbnail" />
                            </v-avatar>
                        </div>
                        <div v-else>
                            <v-avatar
                                class="ma-3"
                                size="125"
                                >
                                NO IMAGE
                            </v-avatar>
                        </div>


                        <div>
                            <v-card-title

                                v-text="aimodel.name"
                            >
                            </v-card-title>
                            <v-card-subtitle>
                                {{ $t('common.updated_at') }} {{ dateTimeString(aimodel.updated_at) }}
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
            </v-card>
            <div class="mt-10">
            {{ $t('common.recent_activities')}}
            </div>
            <v-card
                outlined
                class="mt-2">
                <v-card>
                    <v-card-title>
                        <v-spacer></v-spacer>
                        <v-text-field
                            v-model="search"
                            append-icon="mdi-magnify"
                            :label="$t('common.search')"
                        ></v-text-field>
                    </v-card-title>
                    <v-data-table
                        item-key="name"
                        :loading="is_loading_activities"
                        :loading-text="$t('common.plrease_wait_now_loading')"
                        single-line
                        hide-details
                        :headers="headers"
                        :items="predictions"
                        :search="search"
                        >
                        <!-- サムネイル thumbnail -->
                        <template v-slot:[`item.thumbnail`]="{ item }" >
                            <v-avatar
                            class="ma-3"
                            size="80"
                            >
                                <v-img :src="item.thumbnail"
                                ></v-img>
                            </v-avatar>
                        </template>
                        <!-- 作成日 created_at -->
                        <template v-slot:[`item.created_at`]="{ item }" >
                            {{ dateTimeString(item.created_at) }}
                        </template>
                        <!-- AI モデル名 ai model name -->
                        <template v-slot:[`item.ai_model`]="{ item }" >
                            {{ getAiModelName(item.ai_model) }}
                        </template>
                    </v-data-table>
                </v-card>
            </v-card>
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
            aimodels: state => state.aimodel.aimodels.results,
            predictions: state => state.prediction.predictions.results
        })
    },
    data() {
        return {
            only_favorite: false,
            is_loading_ai_model: true,
            is_loading_activities: true,
            search: "",
            headers: [
                {
                    text: this.$t('common.thumbnail'),
                    align: 'start',
                    sortable: false,
                    value: 'thumbnail',
                },
                {
                    text: this.$t('common.ai_model_name'),
                    value: 'ai_model'
                },

                {
                    text: this.$t('common.file_name'),
                    value: 'file_name'
                },
                {
                    text: this.$t('common.datetime'),
                    value: 'created_at'
                },
                {
                    text: this.$t('common.created_by'),
                    value: 'created_by'
                },
                {
                    text: '',
                    sortable: false,
                    value: 'actions',
                    align: 'right'
                },
            ],
        }
    },
    mounted : function(){
        this.$store.dispatch('fetchAiModels')
        .then(res => {
            console.log(res);
            this.$store.dispatch('fetchPredictions')
                .then(res => {
                    this.is_loading_activities = false
                    console.log(res);
            })
            .catch(err => {
                console.log(err);
            })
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
            return dateTimeString(datetime)
        },
        getAiModelName(ai_model_id) {
            var filtered_models = this.aimodels.filter(ai_model => ai_model.id == ai_model_id)
            return filtered_models.length == 1 ? filtered_models[0].name : ""
        }
    }
}
</script>

<style lnag="sass">
</style>
