<template>
    <v-main>

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container class="px-16" fluid>

            <div class="mt-5">
                {{ $t('aimodel.ai_model_list') }}
            </div>
            <v-card>
                <div class="d-flex px-4" flat>
                    <!-- 新規作成ボタン -->
                    <div class="align-self-center">
                        <v-btn
                            color="primary"
                            @click="onCreateAiModelButton()"
                            :disabled="addModelBtnDisabled "
                            :loading="is_loading_activities || is_loading_aimodels">
                            <v-icon>
                                mdi-new-box
                            </v-icon>
                            {{ $t('common.create') }}
                        </v-btn>
                    </div>
                    <!-- お気に入りのみ -->
                    <div flat class="ml-auto">
                        <v-switch
                            inset
                            v-model="only_favorite"
                            :label="$t('common.only_favorite')"
                            :disabled="is_loading_activities || is_loading_aimodels"
                        ></v-switch>
                    </div>
                </div>
                <v-card
                    oulined
                    :loading="is_loading_aimodels"
                    :disabled="is_loading_aimodels"
                    class="mt-2 d-flex flex-wrap">

                    <!-- AIモデル -->
                    <v-card
                        class="ma-2 justify-space-between"
                        v-for="(aimodel, i) in aimodels"
                        :key="i"
                        @click="onClickAiModelCard(aimodel)"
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
                                    <v-btn icon @click.stop="onFavoriteAiModelButton(aimodel, !isFavoriteAiModel(aimodel))">
                                        <v-icon color="orange" v-if="isFavoriteAiModel(aimodel)">
                                            mdi-star
                                        </v-icon>
                                        <v-icon v-else>
                                            mdi-star
                                        </v-icon>
                                    </v-btn>
                                    <!-- メニュー menu -->
                                    <v-menu offset-y>
                                        <template v-slot:activator="{ on, attrs }">
                                            <v-btn icon v-bind="attrs" v-on="on">
                                                <v-icon>
                                                    mdi-dots-horizontal
                                                </v-icon>
                                            </v-btn>
                                        </template>
                                        <v-list>
                                            <!-- AIモデル編集メニュー edit Ai model delete -->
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
                                            <!-- AIモデル削除メニュー delete Ai model delete -->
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
                    <div class="col-12">
                        <v-pagination
                            v-show="model_page_count > 1"
                            v-model="model_page"
                            :length="model_page_count"
                            :total-visible="10"
                        >
                        </v-pagination>
                    </div>
                </v-card>
            </v-card>

            <!-- アクティビティ -->
            <div class="mt-10">
                {{ $t('common.recent_activities') }}
            </div>
            <v-card class="mt-2">
                <v-card
                    :disabled="is_loading_activities"
                >
                    <v-card-title>
                        <v-spacer></v-spacer>
                        <v-text-field v-model="search" append-icon="mdi-magnify" :label="$t('common.search')">
                        </v-text-field>
                    </v-card-title>
                    <v-data-table
                        style="cursor: pointer"
                        item-key="id"
                        :loading="is_loading_activities"
                        :loading-text="$t('common.please_wait_now_loading')"
                        single-line
                        hide-details
                        :hide-default-footer="true"
                        :headers="headers"
                        :items="predictions"
                        @click:row="onSelectActivity"
                        :items-per-page="this.$dataTableItemsPerPage">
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

                        <!-- カスタム ページャー-->
                        <template v-slot:footer>
                            <v-pagination
                                v-show="page_count > 0"
                                v-model="activity_page"
                                :length="page_count"
                                :total-visible="10"
                            >
                            </v-pagination>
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


        <!-- ai mdoel delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteAimodelMessage.title"
            :message="deleteAimodelMessage.message"
            :isOpen="showDeleteAimodelDialog"
            @deleteItem="deleteAiModelDialog"
            @closeDelete="closeDeleteAimodelDialog"
        >
        </DeleteVerifyDialogView>

        <!-- activity delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteActivityMessage.title"
            :message="deleteActivityMessage.message"
            :isOpen="showDeleteActivityDialog"
            @deleteItem="deleteActivityDialog"
            @closeDelete="closeDeleteActivityDialog"
        >
        </DeleteVerifyDialogView>
    </v-main>
</template>

<script>
import HeaderView from '../components/HeaderView'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { mapState } from 'vuex'
import { dateTimeString } from '../helper/datetime'
import AIModeInformationView from '../components/AIModeInformationView.vue'

export default {
    components: {
        HeaderView,
        AIModeInformationView,
        DeleteVerifyDialogView,
        SnackView
    },
    computed: {
        ...mapState({
            aimodels: state => state.aimodel.aimodels.results,
            models_count: state => state.aimodel.aimodels.count,
            predictions: state => state.prediction.predictions.results,
            predictions_count: state => state.prediction.predictions.count,
            favorite_aimodels: state => state.aimodel.favorite_aimodels.results,
            currentUser: state => state.account.loggedInUser,
        }),
        page_count: function() {
            return this.$Utils.calcPageCount(this.predictions_count);
        },
        model_page_count: function() {
            return this.$Utils.calcPageCount(this.models_count);
        },
        addModelBtnDisabled: function() {
            return this.currentUser.is_superuser || this.currentUser.contract_models <= this.models_count;
        },
    },
    data() {
        return {
            only_favorite: false,
            is_loading_activities: false,
            is_loading_aimodels: false,

            // delete activity
            delete_activity: null,
            showDeleteActivityDialog: false,
            deleteActivityMessage: {title: this.$t('activity.delete_dialog.title'), message: this.$t('activity.delete_dialog.message'),},

            // delete dialog
            delete_ai_model: null,
            showDeleteAimodelDialog: false,
            deleteAimodelMessage: {title: this.$t('aimodel.delete_dialog.title'), message: this.$t('aimodel.delete_dialog.message'),},

            // activity pager
            activity_page: 1,
            model_page:1,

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
    watch: {
        // pager変更時にアクティビティを再取得
        activity_page: function() {
            this.fetchPredictions()
            console.log(this.activity_page)
        },
        model_page: function() {
            this.fetchAiModels()
            console.log(this.model_page)
        },
        // 推論履歴検索
        search: async function() {
            this.activity_page = 1;
            this.fetchPredictions();
        },
        page_count: function() {
            if(0 < this.page_count && this.page_count < this.activity_page) {
                this.activity_page = this.page_count;
            }
        },
        model_page_count: function() {
            if(0 < this.model_page_count && this.model_page_count < this.model_page) {
                this.model_page = this.model_page_count;
            }
        },
    },
    mounted: function () {
        document.title = this.$t('appbar.menus.aimodels')
        // 初期データ取得
        this.fetchAll()
    },
    methods: {
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        // 初期データ取得
        async fetchAll() {
            this.setLoading(true)
            try {
                var res = null
                // AIモデル情報
                res = await this.$store.dispatch('fetchFavoriteAiModels')
                // AIモデル取得
                // fetch ai models
                res = await this.$store.dispatch('fetchAiModels')
                // 推論（アクティビティー）
                res = await this.fetchPredictions()
                console.log(res)
            } catch (err) {
                console.log(err)
            } finally {
                this.setLoading(false)
            }
        },
        // AIモデル一覧取得
        async fetchAiModels() {
            this.setLoading(true)
            // get ai models
            try {
                const res = await this.$store.dispatch('fetchAiModels', { page: this.model_page })
                console.log(res);
            } catch (err) {
                console.log(err);
            } finally {
                this.setLoading(false)
            }
        },
        // 推論一覧取得
        async fetchPredictions() {
            // get predictions
            this.setLoading(true)
            try {
                const res = await this.$store.dispatch('fetchPredictions', { page: this.activity_page, search: this.search })
                console.log(res);
            } catch (err) {
                console.log(err);
            } finally {
                this.setLoading(false)
            }
        },
        // AIモデルに関するお気に入り情報を取得
        getFavoriteAimodel(aimodel) {
            if (this.favorite_aimodels) {
                const favorite_aimodel = this.favorite_aimodels.filter(favorite_model => favorite_model.ai_model == aimodel.id)
                if (favorite_aimodel.length) {
                    return favorite_aimodel[0]
                } else {
                    return null
                }
            }
            else return null
        },
        // お気に入りのAIモデル
        isFavoriteAiModel(aimodel) {
            if (this.favorite_aimodels) {
                const favorite_aimodel = this.getFavoriteAimodel(aimodel)
                if (favorite_aimodel) {
                    return favorite_aimodel.is_favorite
                }
            }
            return false
        },
        // AIモデル新規作成
        // Create AI Model
        onCreateAiModelButton() {
            this.$refs.aiModelDialog.init_ai_model()
            this.$refs.aiModelDialog.showDialog(true)
        },
        // AIモデル編集
        // Edit AI Model
        onEditAiModelButton(aimodel) {
            var edit_aimodel = {}
            Object.assign(edit_aimodel, aimodel)
            this.$refs.aiModelDialog.setEditAiModel(edit_aimodel)
            this.$refs.aiModelDialog.showDialog(true)
            console.log(aimodel)
        },
        // AIモデル削除
        // Delete AI Model
        onDeleteAiModelButton(aimodel) {
            self.delete_ai_model = aimodel
            this.showDeleteAimodelDialog = true
            console.log(aimodel)
        },
        // AIモデル お気に入り
        // Make AI Model Favorite
        async onFavoriteAiModelButton(aimodel, is_favorite) {
            const favorite_aimodel = this.getFavoriteAimodel(aimodel)
            if (favorite_aimodel) {

                var  favorite = {}
                Object.assign(favorite, favorite_aimodel)
                favorite.is_favorite = is_favorite

                delete favorite.id

                const data = {
                    favorite_id: favorite_aimodel.id,
                    data: favorite
                }
                // 既存レコードがある場合は更新
                try {
                    const res = await this.$store.dispatch('updateFavoriteAiModel', data)
                    console.log(res)
                } catch (err) {
                    console.log(err)
                }
            } else {
                // 新規作成
                const data = {
                    ai_model: aimodel.id,
                    is_favorite: is_favorite
                }
                // 既存レコードがある場合は更新
                try {
                    const res = await this.$store.dispatch('createFavoriteAiModel', data)
                    console.log(res)
                } catch (err) {
                    console.log(err)
                }
            }
            console.log(aimodel)
        },
        // 推論削除
        // Delete AI Model
        onDeleteActivityButton(activity) {
            self.delete_activity = activity
            this.showDeleteActivityDialog = true
            console.log(activity)
        },
        // AIモデル編集ダイアログ 更新成功
        onSuccessUpdateAiModel(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'))
            console.log(res)
        },
        // AIモデル編集ダイアログ 更新失敗
        onFailedUpdateAiModel(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },
        // AIモデル編集ダイアログ 作成成功
        onSuccessCreateAiModel(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_create'))
            this.model_page = 1
            this.fetchAiModels()
            console.log(res)
        },
        // AIモデル編集ダイアログ 作成失敗
        onFailedCreateAiModel(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },
        // アクティビティ選択
        async onSelectActivity(prediction) {
            const selected_prediction = this.predictions.indexOf(prediction);
            console.log(selected_prediction)
            if (selected_prediction >= 0) {
                this.setLoading(true)
                try {
                    var res = null
                    var model_id = prediction.ai_model

                    // 推論履歴のモデルIDからAIモデルを取得
                    // get ai model object from model id in prediction history and set state it as selected ai model
                    res = await this.$store.dispatch('fetchAiModel', model_id)
                    // 過去の推論情報を取得
                    res = await this.$store.dispatch('fetchPredictions', { model_id: model_id, page: 1 })
                    // アノテーション情報を取得
                    res = await this.$store.dispatch('fetchAnnotations', {
                        model_id: model_id,
                        page: 1,
                        ordering: '-created_at',
                        only_no_uploaded: false
                    })
                    // クラスペア
                    res = await this.$store.dispatch('fetchAiModelClassPair', { model_id: model_id })

                    console.log(res)
                    // AI拾い画面に遷移
                    this.$router.push({ name: 'aimodel', params: {prediction: prediction} });
                } catch (err) {
                    console.log(err)
                } finally {
                    this.setLoading(false)
                }
            }

        },
        // AIモデルカード選択
        // select AI model card
        async onClickAiModelCard(aimodel) {
            const selected_aimodel = this.aimodels.indexOf(aimodel);
            console.log(selected_aimodel)

            if (selected_aimodel >= 0) {
                this.setLoading(true)
                try {
                    var res = null
                    // 選択されてAIモデル情報をstateに設定
                    // set selected ai model to state
                    res = await this.$store.dispatch('setSelectedAiModel', aimodel)
                    // 過去の推論情報を取得
                    res = await this.$store.dispatch('fetchPredictions', { model_id: aimodel.id, page: 1 })
                    // アノテーション情報を取得
                    res = await this.$store.dispatch('fetchAnnotations', {
                        model_id: aimodel.id,
                        page: 1,
                        ordering: '-created_at',
                        only_no_uploaded: false
                    })
                    // クラスペア
                    res = await this.$store.dispatch('fetchAiModelClassPair', { model_id: aimodel.id })

                    console.log(res)
                    // AI拾い画面に遷移
                    this.$router.push({ name: 'aimodel', params: {id: aimodel.id} });
                } catch (err) {
                    console.log(err)
                } finally {
                    this.setLoading(false)
                }
            }
        },
        // AIモデル削除 了解ボタン押下
        // click ok button
        async deleteAiModelDialog() {
            try {
                const res = await this.$store.dispatch('deleteAiModel', self.delete_ai_model.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.showDeleteAimodelDialog = false
                self.delete_ai_model = null
                console.log(res);
                this.fetchAiModels()
            } catch (err) {
                    this.$refs.snackView.showError(err.request.response)
                    this.showDeleteAimodelDialog = false
                    console.log(err);
            }
        },
        // AIモデル削除 閉じるボタン押下
        // click close button
        closeDeleteAimodelDialog() {
            this.showDeleteAimodelDialog = false
        },
        // アクティビティー削除ダイアログ 了解ボタン押下
        // click ok button
        async deleteActivityDialog() {
            try {
                const res = await this.$store.dispatch('deletePrediction', self.delete_activity.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.showDeleteActivityDialog = false
                console.log(res);
                this.fetchPredictions()
            } catch (err) {
                this.$refs.snackView.showError(err.request.response)
                this.showDeleteActivityDialog = false
                console.log(err);
            }
        },
        // アクティビティー削除ダイアログ 閉じるボタン押下
        // click cancel button
        closeDeleteActivityDialog() {
            this.showDeleteActivityDialog = false
        },
        setLoading(is_loading) {
            this.is_loading_activities = is_loading
            this.is_loading_aimodels = is_loading
        }
    }
}
</script>

<style lnag="sass">
</style>
