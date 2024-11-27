<template>
    <v-container fluid>
        <!-- モデル名表示 -->
        <div class="d-flex ma-2 aimodel-name" flat>
                {{ selected_aimodel.name }}
        </div>

        <v-card
            :disabled="is_loading_preditions"
            :loading="displayType == 1 && is_loading_preditions"
        >
            <v-card-title>
                <v-spacer></v-spacer>
                <v-text-field v-model="search" append-icon="mdi-magnify" :label="$t('common.search')">
                </v-text-field>
                <v-btn-toggle
                    rounded
                    mandatory
                    class="align-self-center ml-6"
                    v-model="displayType"
                    >
                    <v-btn>
                        <v-icon>mdi-list-box-outline</v-icon>
                    </v-btn>
                    <v-btn>
                        <v-icon>mdi-image-outline</v-icon>
                    </v-btn>
                </v-btn-toggle>
            </v-card-title>
            <!-- list -->
            <v-data-table
                style="cursor: pointer"
                item-key="predictions"
                :loading="is_loading_preditions"
                :loading-text="$t('common.please_wait_now_loading')"
                single-line
                hide-details
                :headers="headers"
                :items="predictions"
                :hide-default-footer="true"
                @click:row="onSelectPrediction"
                v-if="displayType == 0"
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
                    <v-icon class="mr-2" color="error" @click.stop="onDeletePredictionButton(item)">
                        mdi-delete-outline
                    </v-icon>
                </template>

                <!-- カスタム ページャー-->
                <template v-slot:footer>
                    <v-pagination
                        v-show="page_count > 0"
                        v-model="page"
                        :length="page_count"
                        :total-visible="10"
                    >
                    </v-pagination>
                </template>

            </v-data-table>
            <!-- card -->
            <div
                class="mt-2 d-flex flex-wrap"
                v-if="displayType == 1">
                <v-card
                    class="ma-2 justify-space-between"
                    v-for="prediction of getCardViewData"
                    :key="prediction.id"
                    @click="onSelectPrediction(prediction)"
                >
                    <v-img
                        height="200"
                        width="300"
                        :src="prediction.thumbnail"
                    >
                    </v-img>
                    <v-card-subtitle class="d-flex flex-column">
                        <v-row align="center">
                            <div class="ml-auto">
                                {{ $t('common.created_at') }} {{ dateTimeString(prediction.created_at) }}
                            </div>
                        </v-row>
                        <v-row  class="ml-auto">
                            {{ prediction.file_name }}
                        </v-row>
                        <v-row  class="ml-auto">
                            {{ prediction.created_by_name }}
                        </v-row>
                    </v-card-subtitle>

                    <v-card-actions>
                        <v-spacer></v-spacer>
                        <v-btn icon @click.stop="onDeletePredictionButton(prediction)">
                            <v-icon color="error">
                                mdi-delete-outline
                            </v-icon>
                        </v-btn>

                    </v-card-actions>
                </v-card>
                <div class="col-12">
                    <v-pagination
                                v-show="page_count > 1"
                                v-model="page"
                                :length="page_count"
                                :total-visible="10"
                            >
                    </v-pagination>
                </div>
            </div>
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
            return this.$Utils.calcPageCount(this.predictions_count);
        },
        getCardViewData: function() {
            let dataCount = this.$dataTableItemsPerPage < this.predictions_count ? this.$dataTableItemsPerPage : this.predictions_count
            return this.predictions.slice(0, dataCount)
        },
    },
    data() {
        return {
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
                    text:this.$t('common.execute_prediction'),
                    sortable: false,
                    value: 'prediction'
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
            page: 1,
            displayType: 0,
            is_loading_preditions: false,
        }
    },
    watch: {
        page: function() {
            this.fetchPredictions()
        },
        search: function() {
            this.page = 1;
            this.fetchPredictions()
        },
        page_count: function() {
            if(0 < this.page_count && this.page_count < this.page) {
                this.page = this.page_count;
            }
        },
    },
    methods: {
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        // 過去の推論情報を取得
        async fetchPredictions() {
            this.is_loading_preditions = true
            try {
                const res = await this.$store.dispatch('fetchPredictions', {model_id: this.selected_aimodel.id, page: this.page, search: this.search })
                console.log(res);

            } catch (err) {
                console.log(err);
            } finally {
                this.is_loading_preditions = false
            }
        },
        // 過去の拾い情報を選択
        onSelectPrediction(prediction) {
            const selected_prediction = this.predictions.indexOf(prediction);
            console.log(selected_prediction)
            if (selected_prediction >= 0) {
                // AI拾い画面に遷移
                this.$emit('onSelectedPrediction', prediction)
            }
        },
        // 推論削除
        onDeletePredictionButton(prediction) {
            this.delete_prediction = prediction
            this.showDeletePredictionDialog = true
            console.log(prediction)
        },
        // 推論履歴削除ダイアログ 了解ボタン押下
        // click ok button
        async deletePredictionDialog() {

            try {
                const res = await this.$store.dispatch('deletePrediction', this.delete_prediction.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.fetchPredictions()
                this.showDeletePredictionDialog = false
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(err.request.response)
                this.showDeletePredictionDialog = false
                console.log(err);
            }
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
.aimodel-name {
    font-size: 1.5rem;
    font-weight: 200;
}
</style>
