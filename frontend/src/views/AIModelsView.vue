<template>
    <v-main>

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container class="px-16" fluid>
            <div class="d-flex" flat>
                <!-- 新規作成ボタン -->
                <div class="align-self-center">
                    <v-btn color="primary" @click="onCreateAiModelButton()">
                        {{ $t('common.create') }}
                    </v-btn>
                </div>
                <!-- お気に入りのみ -->
                <div flat class="ml-auto">
                    <v-switch inset v-model="only_favorite" :label="$t('common.only_favorite')"></v-switch>
                </div>
            </div>
            <div class="mt-5">
                {{ $t('aimodel.ai_model_list') }}
            </div>
            <v-card
                oulined
                class="mt-2 d-flex flex-wrap justify-center">
                <!-- AIモデル -->
                <v-card
                    class="ma-2 justify-space-between"
                    v-for="(aimodel, i) in aimodels"
                    :key="i"
                    @click="onClickAiModelCard(item)"
                    v-show="!only_favorite || (isFavoriteAiModel(aimodel) && only_favorite)"
                    >
                    <div class="d-flex flex-no-wrap justify-space-between">

                        <div v-if="aimodel.thumbnail">
                            <v-avatar class="ma-3" size="125">
                                <v-img :src="aimodel.thumbnail" />
                            </v-avatar>
                        </div>
                        <div v-else>
                            <v-avatar class="ma-3" size="125">
                                NO IMAGE
                            </v-avatar>
                        </div>

                        <div>
                            <v-card-title v-text="aimodel.name">
                            </v-card-title>
                            <v-card-subtitle>
                                {{ $t('common.updated_at') }} {{ dateTimeString(aimodel.updated_at) }}
                            </v-card-subtitle>

                            <v-card-actions>
                                <v-spacer></v-spacer>
                                <v-btn icon @click.stop="onFavoriteAiModelButton(aimodel)">
                                    <v-icon color="orange" v-if="isFavoriteAiModel(aimodel)">
                                        mdi-star
                                    </v-icon>
                                    <v-icon v-else>
                                        mdi-star
                                    </v-icon>
                                </v-btn>
                                <v-menu offset-y>
                                    <template v-slot:activator="{ on, attrs }">
                                        <v-btn icon v-bind="attrs" v-on="on">
                                            <v-icon>
                                                mdi-dots-horizontal
                                            </v-icon>
                                        </v-btn>
                                    </template>
                                    <v-list>
                                        <v-list-item link @click="onEditAiModelButton(aimodel)">
                                            <v-list-item-icon>
                                                <v-icon>
                                                    mdi-text-box-edit-outline
                                                </v-icon>
                                            </v-list-item-icon>
                                            <v-list-item-content>
                                                <v-list-item-title>{{ $t('common.edit') }}</v-list-item-title>
                                            </v-list-item-content>
                                        </v-list-item>
                                        <v-list-item link @click="onDeleteAiModelButton(aimodel)">
                                            <v-list-item-icon>
                                                <v-icon color="error">
                                                    mdi-delete-outline
                                                </v-icon>
                                            </v-list-item-icon>
                                            <v-list-item-content>
                                                <v-list-item-title>{{ $t('common.delete') }}</v-list-item-title>
                                            </v-list-item-content>
                                        </v-list-item>
                                    </v-list>
                                </v-menu>
                            </v-card-actions>
                        </div>
                    </div>
                </v-card>
            </v-card>
            <div class="mt-10">
                {{ $t('common.recent_activities') }}
            </div>
            <v-card class="mt-2">
                <v-card>
                    <v-card-title>
                        <v-spacer></v-spacer>
                        <v-text-field v-model="search" append-icon="mdi-magnify" :label="$t('common.search')">
                        </v-text-field>
                    </v-card-title>
                    <v-data-table
                        style="cursor: pointer"
                        item-key="latest_activities"
                        :loading="is_loading_activities"
                        :loading-text="$t('common.plrease_wait_now_loading')" single-line hide-details
                        :headers="headers"
                        :items="predictions"
                        :search="search"
                        @click:row="onSelectActivity">
                        <!-- サムネイル thumbnail -->
                        <template v-slot:[`item.thumbnail`]="{ item }">
                            <v-avatar class="ma-3" size="80">
                                <v-img :src="item.thumbnail"></v-img>
                            </v-avatar>
                        </template>
                        <!-- 作成日 created_at -->
                        <template v-slot:[`item.created_at`]="{ item }">
                            {{ dateTimeString(item.created_at) }}
                        </template>

                        <!-- 削除ボタン delete button -->
                        <template v-slot:[`item.action`]="{ item }">
                            <v-icon class="mr-2" color="error" @click.stop="onDeleteActivityButton(item)">
                                mdi-delete-outline
                            </v-icon>
                        </template>
                    </v-data-table>
                </v-card>
            </v-card>
        </v-container>

        <!-- AI Model information view-->
        <AIModeInformationView
            ref="aiModelDialog"
            @onSuccessUpdateAiModel="onSuccessUpdateAiModel"
            @onFailedUpdateAiModel="onFailedUpdateAiModel"
            @onSuccessCreateAiModel="onSuccessCreateAiModel"
            @onFailedCreateAiModel="onFailedCreateAiModel"
            >
        </AIModeInformationView>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

    </v-main>
</template>

<script>
import HeaderView from '../components/HeaderView'
import SnackView from '../components/SnackView'
import { mapState } from 'vuex'
import { dateTimeString } from '../helper/datetime'
import AIModeInformationView from '../components/AIModeInformationView.vue'

export default {
    components: {
        HeaderView,
        AIModeInformationView,
        SnackView
    },
    computed: {
        ...mapState({
            aimodels: state => state.aimodel.aimodels.results,
            predictions: state => state.prediction.predictions.results,
            favorite_aimodels: state => state.aimodel.favorite_aimodels.results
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
                    text: this.$t('aimodel.ai_model_name'),
                    value: 'ai_model_name'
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
                    value: 'created_by_name'
                },
                {
                    text: '',
                    sortable: false,
                    value: 'action',
                    align: 'right'
                },
            ],
        }
    },
    mounted: function () {

        this.$store.dispatch('fetchFavoriteAiModels')
            .then(res => {
                console.log(res);
                // AIモデル取得
                // fetch ai models
                this.$store.dispatch('fetchAiModels')
                    .then(res => {
                        console.log(res);
                        // 推論一覧取得
                        // get predictions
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
            })
            .catch(err => {
                console.log(err);
            })
    },
    methods: {
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        // お気に入りのAIモデル
        isFavoriteAiModel(ai_model) {
            if (this.favorite_aimodels) {
                const favorite_ai_model = this.favorite_aimodels.filter(favorite_model => favorite_model.ai_model == ai_model.id && favorite_model.is_favorite)
                if (favorite_ai_model.length) {
                    return true
                } else {
                    return false
                }
            }
        },
        // AIモデル新規作成
        // Create AI Model
        onCreateAiModelButton() {
            this.$refs.aiModelDialog.init_ai_model()
            this.$refs.aiModelDialog.showDialog(true)
            console.log("")
        },
        // AIモデル編集
        // Edit AI Model
        onEditAiModelButton(ai_model) {
            var edit_ai_model = {}
            Object.assign(edit_ai_model, ai_model)
            this.$refs.aiModelDialog.setEditAiModel(edit_ai_model)
            this.$refs.aiModelDialog.showDialog(true)
            console.log(ai_model)
        },
        // AIモデル削除
        // Delete AI Model
        onDeleteAiModelButton(ai_model) {
            console.log(ai_model)
            this.$store.dispatch('deleteAiModel', ai_model.id)
                .then(res => {
                    this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                    console.log(res);
                })
                .catch(err => {
                    this.$refs.snackView.showError(err.request.response)
                    console.log(err);
                })
        },
        // AIモデル お気に入り
        // Make AI Model Favorite
        onFavoriteAiModelButton(ai_model) {
            console.log(ai_model)
        },
        // 推論削除
        // Delete AI Model
        onDeleteActivityButton(activity) {
            console.log(activity)
        },
        // AIモデル編集ダイアログ 更新成功
        onSuccessUpdateAiModel(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'))
            console.log(res)
        },
        onFailedUpdateAiModel(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },
        onSuccessCreateAiModel(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_create'))
            console.log(res)
        },
        onFailedCreateAiModel(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },
        // アクティビティ選択
        onSelectActivity(item) {
            const selected = this.predictions.indexOf(item);
            console.log(selected)
            this.$router.push({ name: 'aimodel' });
        },
        onClickAiModelCard(ai_model) {
            const selected = this.aimodels.indexOf(ai_model);
            console.log(selected)
            this.$router.push({ name: 'aimodel' });
        }

    }
}
</script>

<style lnag="sass">
</style>
