<template>
    <v-container fluid>
        <!-- 物件名表示 -->
        <div class="d-flex ma-2 building-name" flat>
                {{ building.name }}
        </div>

        <div class="d-flex mb-6" flat>
            <!-- 一括推論表示 -->
            <div class="align-self-center ml-2">
                <v-btn
                    color="primary"
                    @click="onDisplayPredictionBulkButton()"
                    :loading="is_loading_preditions"
                >
                    <v-icon>
                        mdi-image-filter-center-focus-weak
                    </v-icon>
                    {{ $t('building.display_prediction_bulk') }}
                </v-btn>
            </div>

            <!-- 一括エクスポート -->
            <div class="align-self-center ml-2">
                <v-btn
                    color="primary"
                    @click="onExportBulkButton()"
                    :loading="is_loading_preditions"
                    v-show="false"
                >
                    <v-icon>
                        mdi-file-excel
                    </v-icon>
                    {{ $t('building.export_bulk') }}
                </v-btn>
            </div>

            <!-- 物件選択 -->
            <div class="align-self-center ml-2">
                <v-btn
                    color="primary"
                    @click="onSelectBuilding()"
                    :loading="is_loading_preditions"
                    :disabled="buildinSelectState"
                >
                    <v-icon>
                        mdi-playlist-check
                    </v-icon>
                    {{ $t('building.select') }}
                </v-btn>
            </div>
        </div>

        <!-- 図面リスト -->
        <v-card
            :disabled="is_loading_preditions"
            :loading="activeDisplayType == displayType.CARD && is_loading_preditions"
        >
            <v-card-title>
                <!-- カード選択ボタン -->
                <div v-if="activeDisplayType == displayType.CARD" class="d-flex mb-6" flat>
                    <!-- 全ON -->
                    <div class="align-self-center">
                        <v-btn
                            color="secondary"
                            @click="onSelectAllBuildingButton()"
                            :loading="is_loading_preditions"
                        >
                            <v-icon>
                                mdi-checkbox-marked-outline
                            </v-icon>
                            {{ $t('common.all_on') }}
                        </v-btn>
                    </div>
                    <!-- 全OFF -->
                    <div class="align-self-center ml-2">
                        <v-btn
                            color="secondary"
                            @click="onDeSelectAllBuildingButton()"
                            :loading="is_loading_preditions"
                        >
                            <v-icon>
                                mdi-checkbox-blank-outline
                            </v-icon>
                            {{ $t('common.all_off') }}
                        </v-btn>
                    </div>
                </div>
                <v-spacer></v-spacer>
                <!-- 検索バー -->
                <v-text-field v-model="search_building" append-icon="mdi-magnify" :label="$t('common.search')">
                </v-text-field>

                <!-- 表示切替 -->
                <v-btn-toggle
                    rounded
                    mandatory
                    class="align-self-center ml-6"
                    v-model="activeDisplayType"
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
                v-model="selectItem"
                v-if="activeDisplayType == displayType.LIST"
                @click:row="onSelectPrediction"
                :headers="headers"
                :items="predictions"
                item-key="id"
                style="cursor: pointer"
                show-select
                single-line
                :loading="is_loading_preditions"
                :loading-text="$t('common.please_wait_now_loading')"
                hide-details
                :hide-default-footer="true"
                :items-per-page="this.$dataTableItemsPerPage"
            >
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

                <!-- 複製ボタン duplication button -->
                <template v-slot:[`item.duplication`]="{ item }">
                    <v-chip color="primary" outlined size="small" @click.stop="onDuplicatePredictionButton(item)">
                        {{ $t('common.duplication') }}
                    </v-chip>
                </template>

                <!-- 削除ボタン delete button -->
                <template v-slot:[`item.delete`]="{ item }">
                    <v-icon class="mr-2" color="error" @click.stop="onDeletePredictionButton(item)">
                        mdi-delete-outline
                    </v-icon>
                </template>

                <!-- カスタム ページャー -->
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
                v-if="activeDisplayType == displayType.CARD"
            >
                <v-card
                    class="ma-2 justify-space-between"
                    v-for="prediction of getCardViewData"
                    :key="prediction.id"
                    @click="onSelectPrediction(prediction)"
                >
                    <!-- サムネイル thumbnail -->
                    <v-img
                        height="200"
                        width="300"
                        :src="prediction.thumbnail"
                    >
                    </v-img>
                    <v-card-subtitle class="d-flex flex-column">
                        <v-row align="center">
                            <!-- チェックボックス @click.stop="" で通知停止-->
                            <v-checkbox
                                dense
                                v-model="selectItem"
                                multiple
                                :value="prediction"
                                @click.stop=""
                            >
                            </v-checkbox>
                            <!-- 作成日 created_at -->
                            <div class="ml-auto">
                                {{ $t('common.created_at') }} {{ dateTimeString(prediction.created_at) }}
                            </div>
                        </v-row>
                        <!-- ファイル名 file_name -->
                        <v-row  class="ml-auto">
                            {{ prediction.file_name }}
                        </v-row>
                        <!-- 作成者 created_by -->
                        <v-row  class="ml-auto">
                            {{ prediction.created_by_name }}
                        </v-row>
                    </v-card-subtitle>

                    <v-card-actions>
                        <v-spacer></v-spacer>
                        <!-- 複製ボタン duplication button -->
                        <v-chip color="primary" outlined size="small" @click.stop="onDuplicatePredictionButton(prediction)">
                            {{ $t('common.duplication') }}
                        </v-chip>

                        <!-- 削除ボタン delete button -->
                        <v-btn icon @click.stop="onDeletePredictionButton(prediction)">
                            <v-icon color="error">
                                mdi-delete-outline
                            </v-icon>
                        </v-btn>
                    </v-card-actions>
                </v-card>
                <!-- カスタム ページャー -->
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

        <!-- 物件変更ダイアログ -->
        <v-dialog :value="selectBuildingState" persistent max-width="600">
            <v-card height="250 " :disabled="is_saving">
                <v-card-title>
                    {{ $t('building.select') }}
                </v-card-title>
                <v-divider></v-divider>

                <v-container class="pa-5">
                    <div class="d-flex">
                        <!-- 物件名 building name -->
                        <v-select
                            v-model="selected_building"
                            :items="getBuildingListItem"
                            :label="$t('building.name')"
                            item-text="name"
                            item-value="id"
                            outlined
                        >
                            <template v-slot:label>
                                <FieldRequireChipView>{{ $t('building.name') }}</FieldRequireChipView>
                            </template>
                        </v-select>
                    </div>
                </v-container>

                <v-divider></v-divider>
                <v-card-actions>
                    <v-spacer></v-spacer>
                    <!-- 保存ボタン save button -->
                    <v-btn
                        :loading="is_saving"
                        color="primary"
                        @click="saveSelectBuilding()">
                        {{ $t('common.save') }}
                    </v-btn>
                    <!-- 閉じるボタン close button -->
                    <v-btn
                        @click="closeSelectBuilding()">
                        {{ $t('common.close') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-container>
</template>

<script>
import { mapState } from 'vuex'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { dateTimeString } from '../helper/datetime'
import { AIModelUtil } from '../helper/aimodelutil'
import _ from "lodash"

export default {
    components: {
        SnackView,
        DeleteVerifyDialogView
    },
    computed: {
        ...mapState({
            buildings: state => state.building.buildings.results,
            building: state => state.building.selected_building,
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
        getBuildingListItem: function() {
            let setItem = this.buildings.filter(building => building.id != this.building.id)
            return setItem
        },
    },
    data() {
        return {
            /**
             * メイン画面
             */
            // リスト or カード
            activeDisplayType: 0,
            displayType: {LIST: 0, CARD: 1},
            // 物件選択ボタン押下可否
            buildinSelectState: true,
            search_building: "",
            is_loading_preditions: false,
            selectItem: [],
            // リストヘッダー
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
                    text: this.$t('aimodel.ai_model_name'),
                    sortable: false,
                    value: 'ai_model_name'
                },
                {
                    text: this.$t('common.file_name'),
                    sortable: false,
                    value: 'file_name'
                },
                {
                    text: this.$t('common.datetime'),
                    sortable: false,
                    value: 'created_at'
                },
                {
                    text: this.$t('common.created_by'),
                    sortable: false,
                    value: 'created_by_name'
                },
                {
                    test: '',
                    sortable: false,
                    value: 'duplication',
                    align: 'right'
                },
                {
                    text: '',
                    sortable: false,
                    value: 'delete',
                    align: 'right'
                },
            ],
            page: 1,

            /**
             * 物件選択ダイアログ
             */
            selectBuildingState: false,
            selected_building: null,
            is_saving: false,

            /**
             * 物件削除ダイアログ
             */
            deletePredictionMessage: {title: this.$t('prediction.delete_dialog.title'), message: this.$t('prediction.delete_dialog.message'),},
            showDeletePredictionDialog: false,
            delete_prediction: {},
        }
    },
    watch: {
        page: function() {
            this.fetchPredictions()
        },
        search_building: function() {
            this.page = 1;
            this.fetchPredictions()
        },
        page_count: function() {
            if(0 < this.page_count && this.page_count < this.page) {
                this.page = this.page_count;
            }
        },
        selectItem: function() {
            if (0 < this.selectItem.length) {
                this.buildinSelectState = false
            } else {
                this.buildinSelectState = true
            }
        },
        building: function() {
            this.$store.dispatch('fetchPredictions', {building_id: this.building.id, page: 1, search: ''})
        },
    },
    methods: {
        /**
         * 日付文字列取得
         * get datetime string
         * @param {date} datetime
         */
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },

        /**
         * 過去の推論情報を取得
         */
        async fetchPredictions() {
            this.is_loading_preditions = true
            try {
                const res = await this.$store.dispatch('fetchPredictions', {building_id: this.building.id, page: this.page, search: this.search_building })
                console.log(res);
            } catch (err) {
                console.log(err);
            } finally {
                this.is_loading_preditions = false
            }
        },

        /**
         * 過去の拾い情報を選択
         * @param {Object} prediction
         */
        onSelectPrediction(prediction) {
            const selected_prediction = this.predictions.indexOf(prediction);
            console.log(selected_prediction)
            if (selected_prediction >= 0) {
                // AI拾い画面に遷移
                this.$emit('onSelectedPrediction', prediction)
            }
        },

        /**
         * 推論の複製ボタン押下
         * @param {Object} prediction
         */
        async onDuplicatePredictionButton(prediction) {
            this.selectItem = []
            // 新規登録用にデータを複製
            let save_data = _.cloneDeep(prediction)
            // 複製元の画像を取得
            let image = new Image()
            image.crossOrigin = 'anonymous'
            image.src = save_data.image
            image.onload = async () => {
                // POST用にデータを変換
                let aimodelUtil = new AIModelUtil(save_data.aimodel, prediction.building, null, null)
                save_data.image = aimodelUtil.imageToBlob(image, 'image/png')
                save_data.prediction = JSON.stringify(save_data.prediction)
                await this.$store.dispatch('createPrediction', save_data)
            }
        },

        // 推論削除
        /**
         * 削除ボタン押下
         * @param {Object} prediction
         */
        onDeletePredictionButton(prediction) {
            this.delete_prediction = prediction
            this.showDeletePredictionDialog = true
            console.log(prediction)
        },

        /**
         * 推論履歴削除ダイアログ 了解ボタン押下
         * click ok button
         */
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

        /**
         * 推論履歴削除ダイアログ 閉じるボタン押下
         * click cancel button
         */
        closeDeletePredictionDialog() {
            this.showDeletePredictionDialog = false
        },

        // ボタン操作
        /**
         * 推論一括選択（カードビュー）
         */
        onSelectAllBuildingButton() {
            this.selectItem = this.predictions
        },

        /**
         * 推論一括選択解除（カードビュー）
         */
        onDeSelectAllBuildingButton() {
            this.selectItem = []
        },

        /**
         * 一括推論表示ボタン押下
         */
        async onDisplayPredictionBulkButton() {
            let selectPredictions = []
            if (this.selectItem.length == 0) {
                // リスト未選択の場合は物件内の図面全て
                await this.$store.dispatch('fetchPredictions', {building_id: this.building.id, page_size: 100, page: 1})
                selectPredictions = this.predictions
            } else {
                selectPredictions = this.selectItem
            }
            this.selectItem = []
            // AI拾い画面に遷移
            this.$emit('onDrawPredictions', selectPredictions)
        },
        /**
         * 一括エクスポートボタン押下
         */
        onExportBulkButton() {

        },

        // 物件選択関連
        /**
         * 物件選択ボタン押下
         */
        onSelectBuilding() {
            this.selected_building = this.building
            this.selectBuildingState = true
        },

        /**
         * 物件選択ダイアログ 保存ボタン押下
         */
        async saveSelectBuilding() {
            let predictions = []
            // 更新用データを作成
            this.selectItem.forEach(prediction => {
                let save_prediction = _.cloneDeep(prediction)
                save_prediction.building = this.selected_building
                predictions.push(save_prediction)
            })
            // 更新
            await this.$store.dispatch('updatePredictionBulk', predictions)
            await this.$store.dispatch('fetchPredictions', {building_id: this.building.id, page: this.page, search: this.search_building })
            // 選択状態を解除
            this.selectItem = []
            this.selectBuildingState = false
        },

        /**
         * 物件選択ダイアログ 閉じるボタン押下
         */
        closeSelectBuilding() {
            this.selectBuildingState = false
        },
    }

}

</script>

<style scoped lnag="sass">
.building-name {
    font-size: 1.5rem;
    font-weight: 200;
}

</style>
