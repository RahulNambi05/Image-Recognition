<template>
    <v-container fluid>
        <v-card>
            <v-card-title>
                <v-spacer></v-spacer>
                <v-text-field v-model="search" append-icon="mdi-magnify" :label="$t('common.search')">
                </v-text-field>
            </v-card-title>
            <v-data-table
                style="cursor: pointer"
                item-key="predictions"
                :loading="is_loading"
                :loading-text="$t('common.please_wait_now_loading')"
                single-line
                hide-details
                :headers="headers"
                :items="predictions"
                :hide-default-footer="true"
                :search="search"
                @click:row="onSelectPrediction">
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
                    <v-icon class="mr-2" color="error" @click.stop="onDeletePredictionButton(item)">
                        mdi-delete-outline
                    </v-icon>
                </template>

                <!-- カスタム ページャー-->
                <template v-slot:footer>
                    <v-pagination
                        v-show="page_count > 1"
                        v-model="page"
                        :length="page_count"
                        :total-visible="10"
                    >
                    </v-pagination>
                </template>

            </v-data-table>
        </v-card>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

        <!-- Prediction delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deletePredictionMessage.title"
            :message="deletePredictionMessage.message"
            :isOpen="showDeletePredictionDialog"
            @deleteItem="deletePredictionDialog"
            @closeDelete="closeDeletePredictionDialog"
        >
        </DeleteVerifyDialogView>
    </v-container>
</template>

<script>
import { mapState } from 'vuex'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { dateTimeString } from '../helper/datetime'

export default {

    components: {
        SnackView,
        DeleteVerifyDialogView
    },
    computed: {
        ...mapState({
            selected_aimodel: state => state.aimodel.selected_aimodel,
            predictions: state => state.prediction.predictions.results,
            predictions_count: state => state.prediction.predictions.count,
        }),
        page_count: function() {
            // Django の settings.pyのREST_FRAMEWORK / PAGE_SIZEと同じ値にする
            // should equal to django settings.py REST_FRAMEWORK / PAGE_SIZE
            const count_per_page = 10

            var page = parseInt(this.predictions_count / count_per_page)
            if (this.predictions_count % count_per_page) {
                page = page + 1
            }
            return page
        }
    },
    data() {
        return {
            is_loading: false,
            delete_prediction: {},
            showDeletePredictionDialog: false,
            deletePredictionMessage: {title: this.$t('prediction.delete_dialog.title'), message: this.$t('prediction.delete_dialog.message'),},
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
            page: 1,
        }
    },
    watch: {
        page: function() {
            console.log(this.page)

            // 過去の推論情報を取得
            this.$store.dispatch('fetchPredictions', {model_id: this.selected_aimodel.id, page: this.page})
                .then(res => {
                    console.log(res);
                })
                .catch(err => {
                    console.log(err);
                })
        },
    },
    methods: {
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        // 過去の拾い情報を選択
        onSelectPrediction(prediction) {
            const selected_prediction = this.predictions.indexOf(prediction);
            console.log(selected_prediction)
            if (selected_prediction >= 0) {
                // AI拾い画面に遷移

            }
        },
        onDeletePredictionButton(prediction) {
            self.delete_prediction = prediction
            this.showDeletePredictionDialog = true
            console.log(prediction)
        },
        // 推論履歴削除ダイアログ 了解ボタン押下
        // click ok button
        deletePredictionDialog() {
            this.$store.dispatch('deletePrediction', self.delete_prediction.id)
                .then(res => {
                    this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                    this.showDeletePredictionDialog = false
                    console.log(res);
                })
                .catch(err => {
                    this.$refs.snackView.showError(err.request.response)
                    this.showDeletePredictionDialog = false
                    console.log(err);
                })
        },
        // 推論履歴削除ダイアログ 閉じるボタン押下
        // click cancel button
        closeDeletePredictionDialog() {
            this.showDeletePredictionDialog = false
        }
    }

}

</script>

<style scoped lnag="sass">

</style>
