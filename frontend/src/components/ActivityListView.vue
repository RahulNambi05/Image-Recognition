<template>
    <v-container fluid>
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
                    <!-- 検索バー search bar -->
                    <v-text-field v-model="search_activity" append-icon="mdi-magnify" :label="$t('common.search')">
                    </v-text-field>
                </v-card-title>
                <!-- リスト -->
                <v-data-table
                    style="cursor: pointer"
                    item-key="id"
                    :loading="is_loading_activities"
                    :loading-text="$t('common.please_wait_now_loading')"
                    single-line
                    hide-details
                    :hide-default-footer="true"
                    :headers="activity_headers"
                    :items="predictions"
                    @click:row="onSelectActivity"
                    :items-per-page="this.$dataTableItemsPerPage">
                    <!-- 推論済み prediction -->
                    <template v-slot:[`item.prediction`]="{ item }">
                        <v-chip v-if="item.prediction.length != 0" size="small">
                            {{ $t('common.finish_prediction') }}
                        </v-chip>
                    </template>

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
                            v-show="activity_page_count > 0"
                            v-model="activity_page"
                            :length="activity_page_count"
                            :total-visible="10"
                        >
                        </v-pagination>
                    </template>
                </v-data-table>
            </v-card>
        </v-card>
    <!-- activity delete verify dialog -->
    <DeleteVerifyDialogView
        :title="deleteActivityMessage.title"
        :message="deleteActivityMessage.message"
        :isOpen="showDeleteActivityDialog"
        @deleteItem="deleteActivityDialog"
        @closeDelete="closeDeleteActivityDialog"
    >
    </DeleteVerifyDialogView>
    <!-- SnackView View -->
    <SnackView ref="snackView"></SnackView>
    </v-container>
</template>

<script>
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { mapState } from 'vuex'
import { dateTimeString } from '../helper/datetime'

export default {
    props: ['activity_type'],
    components: {
        SnackView,
        DeleteVerifyDialogView,
    },
    computed: {
        ...mapState({
            currentUser: state => state.account.loggedInUser,
            predictions: state => state.prediction.predictions.results,
            predictions_count: state => state.prediction.predictions.count,
        }),
        activity_page_count: function() {
            return this.$Utils.calcPageCount(this.predictions_count);
        },
    },
    data() {
        return {
            on_select_activity: false,
            ACTIVITY_TYPE_MODEL: 0,
            ACTIVITY_TYPE_BUILDING: 1,

            is_loading_activities: false,

            // delete activity
            delete_activity: null,
            showDeleteActivityDialog: false,
            deleteActivityMessage: {title: this.$t('activity.delete_dialog.title'), message: this.$t('activity.delete_dialog.message'),},

            // activity pager
            activity_page: 1,

            search_activity: "",
            activity_headers: [
                {
                    text: this.$t('common.thumbnail'),
                    align: 'start',
                    sortable: false,
                    value: 'thumbnail',
                },
                {
                    text:this.$t('common.execute_prediction'),
                    sortable: false,
                    value: 'prediction'
                },
                {
                    text: this.$t('aimodel.ai_model_name'),
                    value: 'ai_model_name'
                },
                {
                    text: this.$t('building.name'),
                    value: 'building_name'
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
        // 推論履歴リストのページ数を計算する
        activity_page_count: function() {
            if(0 < this.activity_page_count && this.activity_page_count < this.activity_page) {
                this.activity_page = this.activity_page_count;
            }
        },
        // 推論履歴検索
        search_activity: async function() {
            this.activity_page = 1;
            this.fetchPredictions();
        },

    },
    mounted: function () {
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
            this.is_loading_activities = true
            try {
                var res = null
                // 推論（アクティビティー）
                res = await this.fetchPredictions()
                console.log(res)
            } catch (err) {
                console.log(err)
            } finally {
                this.is_loading_activities = false
            }
        },
        // 推論一覧取得
        async fetchPredictions() {
            if (this.on_select_activity) {
                return
            }
            // get predictions
            this.is_loading_activities = true
            try {
                const res = await this.$store.dispatch('fetchPredictions', { page: this.activity_page, search: this.search_activity })
                console.log(res);
            } catch (err) {
                console.log(err);
            } finally {
                this.is_loading_activities = false
            }
        },

        // 推論削除
        // Delete AI Model
        onDeleteActivityButton(activity) {
            self.delete_activity = activity
            this.showDeleteActivityDialog = true
            console.log(activity)
        },

        // アクティビティ選択
        async onSelectActivity(prediction) {
            const selected_prediction = this.predictions.indexOf(prediction);
            console.log(selected_prediction)
            if (selected_prediction >= 0) {
                this.on_select_activity = true
                this.is_loading_activities = true
                try {
                    var res = null
                    var model_id = prediction.ai_model
                    let building_id = prediction.building

                    // 推論履歴のモデルIDからAIモデルを取得
                    // get ai model object from model id in prediction history and set state it as selected ai model
                    res = await this.$store.dispatch('fetchAiModel', model_id)
                    // 物件情報を取得
                    res = await this.$store.dispatch('fetchBuilding', building_id)
                    if (this.activity_type == this.ACTIVITY_TYPE_MODEL) {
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
                    } else if (this.activity_type == this.ACTIVITY_TYPE_BUILDING) {
                        // 過去の推論情報を取得
                        res = await this.$store.dispatch('fetchPredictions', { building_id: building_id, page: 1 })
                    }

                    console.log(res)
                    // AI拾い画面に遷移
                    this.$emit('onSelectActivity', prediction)
                } catch (err) {
                    console.log(err)
                } finally {
                    this.is_loading_activities = false
                }
            }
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
    }
}
</script>

<style lnag="sass">
</style>
