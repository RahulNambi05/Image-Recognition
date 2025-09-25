<template>
    <v-container fluid :style="style">
        <!-- タブ -->
        <v-tabs
            v-model="tabs"
            show-arrows>
            <v-tab
                v-for="(file_name, i) in file_names"
                :class="{predicted: isPredicted[i], exported: isExported[i]}"
                :key="i" @click="onTabSelected(i)">
                {{ file_name }}
            </v-tab>
        </v-tabs>

        <!-- クラス選択メニュー -->
        <v-menu
            :close-on-click="drag_mode == DRAG_TYPE.DRAWING_BBOX"
            :close-on-content-click="false"
            v-model="showMenu"
            :position-x="menu_x"
            :position-y="menu_y"
            absolute>
            <v-card
                scrollable
                >
                <v-card-title>

                    <!-- タブアイテム tab items-->
                    <v-tabs v-model="class_tabs">
                        <v-tab key="0">
                            <v-icon>mdi-database-check</v-icon>{{ $t('class.learned_class') }}
                        </v-tab>
                        <v-tab key="1">
                            <v-icon>mdi-database-off</v-icon>{{ $t('class.not_learned_class') }}
                        </v-tab>
                    </v-tabs>

                    <v-text-field
                        v-model="search"
                        append-icon="mdi-magnify"
                        :label="$t('common.search')"
                        single-line
                        hide-details
                    ></v-text-field>

                    <!-- 備考検索 -->
                    <v-row
                        v-if="remarks_state[0] || remarks_state[1]"
                    >
                        <!-- 備考1 -->
                        <v-col
                            class="remarks"
                            v-if="remarks_state[0]"
                        >
                            <v-select
                                v-model="remarks[0]"
                                :items="remarks_item[0]"
                                :label="$t('class.remarks1')"
                                chips
                                multiple
                                hide-details
                            ></v-select>
                        </v-col>
                        <!-- 備考2 -->
                        <v-col
                            class="remarks"
                            v-if="remarks_state[1]"
                        >
                            <v-select
                                v-model="remarks[1]"
                                :items="remarks_item[1]"
                                :label="$t('class.remarks2')"
                                chips
                                multiple
                                hide-details
                            ></v-select>
                        </v-col>
                    </v-row>
                </v-card-title>

                <v-divider></v-divider>

                <v-card-text
                    ref="menu_card"
                    style="max-height: 300px;"
                    class="overflow-y-auto"
                    >
                    <v-data-table
                        v-model="selected_class"
                        dense
                        style="cursor: pointer"
                        item-key="id"
                        single-line
                        hide-details
                        hide-default-footer
                        single-select
                        :search="search"
                        :headers="headers"
                        :items="list_classes"
                        @click:row="onSelectClass"
                        :items-per-page="-1">

                        <!-- サムネイル thumbnail -->
                        <template v-slot:[`item.thumbnail`]="{ item }">
                            <v-avatar class="ma-3" :size="thumbnail_size">
                                <v-img :src="item.thumbnail"></v-img>
                            </v-avatar>
                        </template>

                        <!-- 色 color -->
                        <template v-slot:[`item.color`]="{ item }">
                            <v-avatar
                                size="10"
                                :color="item.color">
                            </v-avatar>
                        </template>

                    </v-data-table>
                </v-card-text>

                <v-divider></v-divider>

                <v-card-actions>

                    <v-spacer></v-spacer>
                    <v-btn
                        @click="showMenu = false">
                        {{ $t('common.close') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-menu>

        <!-- キャンバス -->
        <div id="container" ref="container" tabindex="1"></div>

        <v-overlay :value="show_progress">
            <v-progress-circular indeterminate size="64"></v-progress-circular>
        </v-overlay>

        <!-- フッター -->
        <v-footer fixed class="pl-15">
            <v-row
                align="center"
                no-gutters
                align-self="center"
                justify="center"
                >
                <!-- 物件名 -->
                <v-col
                    v-show="!is_annotation"
                    class="mx-2"
                    cols="12"
                    md="1">
                    <v-text-field
                        class="building-name"
                        :label="$t('building.name')"
                        v-model="selected_building.name"
                        readonly
                        dense
                        hide-details
                        style="font-size: 16px;"
                        >
                    </v-text-field>
                </v-col>
                <!-- AIモデル AI models -->
                <v-col
                    cols="12"
                    md="1">
                    <v-select
                        v-model="selected_model_id"
                        :disabled="is_annotation || !is_bbox_empty"
                        :items="aimodels"
                        :label="$t('aimodel.aimodel')"
                        item-text="name"
                        item-value="id"
                        dense
                        outlined
                        hide-details
                        >
                    </v-select>
                </v-col>
                <!-- しきい値 -->
                <v-col
                    class="text-right pr-3"
                    cols="12"
                    md="1">
                    {{ $t('common.thresh') }}
                </v-col>
                <!-- しきい値スライダー -->
                <v-col
                    class="text-center"
                    cols="12"
                    md="2">
                    <v-slider
                        hide-details
                        v-model="thresh_score_min"
                        :label="$t('common.thresh_score_min')"
                        thumb-label="always"
                        thumb-color="primary">
                    </v-slider>
                    <v-slider
                        hide-details
                        v-model="thresh_score_max"
                        :label="$t('common.thresh_score_max')"
                        thumb-label="always"
                        thumb-color="primary">
                    </v-slider>
                </v-col>
                <!-- ドラッグモード -->
                <v-col
                    cols="12"
                    md="1">
                    <v-btn-toggle
                        rounded
                        mandatory
                        class="align-self-center ml-3"
                        v-model="drag_mode">
                        <v-btn :disabled="isModeToggleDisabled()">
                            <v-icon>mdi-cursor-move</v-icon>
                        </v-btn>
                        <v-btn :disabled="isModeToggleDisabled()">
                            <v-icon>mdi-vector-rectangle</v-icon>
                        </v-btn>
                    </v-btn-toggle>
                </v-col>

                <!-- 表示設定メニュー -->
                <v-col
                    cols="12"
                    md="1">
                    {{ $t('inference.display_setting') }}
                    <v-menu
                        :close-on-content-click="false"
                        top
                        offset-y
                        >
                        <template v-slot:activator="{ on, attrs }">
                        <v-btn
                            icon
                            :loading="is_image_saving"
                            v-bind="attrs"
                            v-on="on"
                            >
                            <v-icon>
                                mdi-menu
                            </v-icon>
                        </v-btn>
                        </template>

                        <v-list
                            width="220"
                        >
                            <!-- 表示切替スイッチ -->
                            <v-list-item
                                v-for="(item) in display_menu_item"
                                :key="item.id"
                            >
                                <v-switch
                                    inset
                                    v-model="$data[item.state]"
                                    :label="item.title"
                                ></v-switch>
                            </v-list-item>
                            <!-- バウンディングボックス既定サイズ -->
                            <v-list-item>
                                <v-text-field
                                    v-model.number="default_box_width"
                                    :label="$t('prediction.default_box_width')"
                                    type="number"
                                ></v-text-field>
                                <div class="pa-3">{{ $t('common.times_symbol') }}</div>
                                <v-text-field
                                    v-model.number="default_box_height"
                                    :label="$t('prediction.default_box_height')"
                                    type="number"
                                ></v-text-field>
                            </v-list-item>
                        </v-list>
                    </v-menu>
                </v-col>

                <!-- 推論・エクスポート -->
                <v-col
                    md="3"
                    class="footer-select-menu"
                    v-if="isPredictionMode"
                >
                    <v-row>
                        <!-- 推論メニュー -->
                        <v-col
                            cols="6"
                        >
                            <v-select
                                v-model="footer_menu_selection.predict"
                                :items="predict_menu_items"
                                :readonly="is_predicting"
                                item-value="id"
                                item-text="title"
                                :label="$t('aimodel.predict') + $t('common.menu')"
                                hide-details
                                append-icon="mdi-play"
                                @click:append="executeFooterMenu(0)"
                            >
                                <template v-slot:selection="{ item }">
                                    <v-icon :color="item.color" >{{ item.icon }}</v-icon>&nbsp;{{ item.title }}
                                </template>
                                <template v-slot:item="{ item, on }">
                                    <v-list-item
                                        v-on="on"
                                        :key="item.id"
                                        @click="selectPredictMenu(item.id)"
                                        :disabled="!isPredictMenuEnabled(item.id)"
                                    >
                                        <v-list-item-icon>
                                            <v-icon :color="item.color" >{{ item.icon }}</v-icon>
                                        </v-list-item-icon>
                                        <v-list-item-content>
                                            <v-list-item-title>
                                                {{ item.title }}
                                            </v-list-item-title>
                                        </v-list-item-content>
                                    </v-list-item>
                                </template>
                                <!-- 推論中止アイコン -->
                                <template v-slot:append-outer>
                                    <v-icon
                                        color="red"
                                        @click="selectPredictMenu(3)"
                                        :disabled="!isPredictMenuEnabled(3)"
                                    >mdi-cancel</v-icon>
                                </template>

                            </v-select>
                        </v-col>
                        <!-- エクスポートメニュー -->
                        <v-col
                            cols="6"
                        >
                             <v-select
                                :readonly="is_exporting"
                                v-model="footer_menu_selection.export"
                                :items="export_menu_items"
                                item-value="id"
                                item-text="title"
                                :label="$t('common.export') + $t('common.menu')"
                                hide-details
                                append-icon="mdi-play"
                                append-outer-icon=" "
                                @click:append="executeFooterMenu(1)"
                            >
                                <template v-slot:selection="{ item }">
                                    <v-icon :color="item.color" >{{ item.icon }}</v-icon>&nbsp;{{ item.title }}
                                </template>
                                <template v-slot:item="{ item, on }">
                                    <v-list-item
                                        v-on="on"
                                        :key="item.id"
                                        @click="selectExportMenu(item.id)"
                                    >
                                        <v-list-item-icon>
                                            <v-icon :color="item.color" >{{ item.icon }}</v-icon>
                                        </v-list-item-icon>
                                        <v-list-item-content>
                                            <v-list-item-title>
                                                {{ item.title }}
                                            </v-list-item-title>
                                        </v-list-item-content>
                                    </v-list-item>
                                </template>
                            </v-select>
                        </v-col>
                    </v-row>
                </v-col>

                <v-col
                    v-if="false"
                    cols="12"
                    md="3"
                    >
                    <v-row>
                        <v-col>
                            <!-- 推論実行ボタン（図面全体） -->
                            <v-btn
                                :loading="is_image_saving"
                                color="primary"
                                @click="execute_prediction_whole"
                                >
                                <v-icon>
                                    mdi-crop-free
                                </v-icon>
                                    {{ $t('common.execute_prediction') }}
                            </v-btn>
                            <!-- 推論メニュー -->
                            <v-menu
                                top
                                offset-y
                                >
                                <template v-slot:activator="{ on, attrs }">
                                    <v-btn
                                        icon
                                        :loading="is_image_saving"
                                        v-bind="attrs"
                                        v-on="on"
                                        color="primary"
                                        >
                                        <v-icon>
                                            mdi-menu
                                        </v-icon>
                                    </v-btn>
                                </template>
                                <v-list>
                                    <v-list-item
                                        v-for="(item) in predict_menu_items"
                                        :key="item.id"
                                        link
                                        @click="selectPredictMenu(item.id)"
                                        :disabled="!isPredictMenuEnabled(item.id)"
                                        >
                                        <v-list-item-icon>
                                            <v-icon :color="item.color" >{{ item.icon }}</v-icon>
                                        </v-list-item-icon>
                                        <v-list-item-content>
                                            <v-list-item-title>
                                                {{ item.title }}
                                            </v-list-item-title>
                                        </v-list-item-content>
                                    </v-list-item>
                                </v-list>
                            </v-menu>
                        </v-col>
                        <v-col>
                            <!-- エクスポートボタン（図面全体） -->
                            <v-btn
                                :loading="is_image_saving"
                                color="secondary"
                                @click="selectExportMenu(0)"
                                >
                                <v-icon>
                                    mdi-file-excel
                                </v-icon>
                                    {{ $t('common.export') }}
                            </v-btn>
                            <!-- エクスポートメニュー -->
                            <v-menu
                                top
                                offset-y
                                >
                                <template v-slot:activator="{ on, attrs }">
                                    <v-btn
                                        icon
                                        :loading="is_image_saving"
                                        v-bind="attrs"
                                        v-on="on"
                                        color="secondary"
                                        >
                                        <v-icon>
                                            mdi-menu
                                        </v-icon>
                                    </v-btn>
                                </template>
                                <v-list>
                                    <v-list-item
                                        v-for="(item) in export_menu_items"
                                        :key="item.id"
                                        link
                                        @click="selectExportMenu(item.id)"
                                        >
                                        <v-list-item-icon>
                                            <v-icon :color="item.color" >{{ item.icon }}</v-icon>
                                        </v-list-item-icon>
                                        <v-list-item-content>
                                            <v-list-item-title>
                                                {{ item.title }}
                                            </v-list-item-title>
                                        </v-list-item-content>
                                    </v-list-item>
                                </v-list>
                            </v-menu>
                        </v-col>
                    </v-row>
                </v-col>
                <v-spacer />
                <!-- その他メニュー -->
                <v-col
                    cols="12"
                    md="1"
                    v-if="isPredictionMode">
                    {{ $t('common.others') }}
                    <v-menu
                        top
                        offset-y
                    >
                        <template v-slot:activator="{ on, attrs }">
                        <v-btn
                            icon
                            :loading="is_image_saving"
                            v-bind="attrs"
                            v-on="on"
                            @click="showMenu = false"
                            >
                            <v-icon>
                                mdi-menu
                            </v-icon>
                        </v-btn>
                        </template>

                        <v-list>
                        <v-list-item
                            v-for="(item) in footer_menu_items"
                            :key="item.id"
                            link
                            @click="selectFooterMenu(item.id)"
                            :disabled="!isUndoRedoMenuEnabled(item.id)"
                            >
                            <v-list-item-icon>
                                <v-icon :color="item.color" >{{ item.icon }}</v-icon>
                            </v-list-item-icon>
                            <v-list-item-content>
                                <v-list-item-title>
                                    {{ item.title }}
                                </v-list-item-title>
                            </v-list-item-content>
                        </v-list-item>
                        </v-list>
                    </v-menu>

                </v-col>
            </v-row>
        </v-footer>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

        <!-- bulk delete checked annotations -->
        <DeleteVerifyDialogView
            :title="deleteAllInferResultsMessage.title"
            :message="deleteAllInferResultsMessage.message"
            :isOpen="showAllInferenceResultsDeleteDialog"
            @deleteItem="deleteAllInferenceResultsDialog"
            @closeDelete="closeAllInferenceResultsDialog"
        >
        </DeleteVerifyDialogView>

        <!-- area delete checked annotations -->
        <DeleteVerifyDialogView
            :title="deleteAreaInferResultsMessage.title"
            :message="deleteAreaInferResultsMessage.message"
            :isOpen="showAreaInferenceResultsDeleteDialog"
            @deleteItem="deleteAreaInferenceResultsDialog"
            @closeDelete="closeAreaInferenceResultsDialog"
        >
        </DeleteVerifyDialogView>

        <!-- output file name -->
        <InputFileNameDialogView
            :isOpen="showInputFileNameDialog"
            :title="this.$t('common.export')"
            extension=".xlsx"
            @enterFileName="enterFileName"
        >
        </InputFileNameDialogView>

    </v-container>
</template>

<script>

import Konva from 'konva'
import _ from "lodash"
import { AIModelUtil } from '../helper/aimodelutil'
import { mapState } from 'vuex'
import SnackView from './SnackView'
import DeleteVerifyDialogView from './DeleteVerifyDialogView'
import InputFileNameDialogView from './InputFileNameDialogView'

export default {

    components: {
        SnackView,
        DeleteVerifyDialogView,
        InputFileNameDialogView,
    },
    computed: {
        ...mapState({
            aimodels: state => state.aimodel.aimodels.results,
            aimodel: state => state.aimodel.selected_aimodel,
            classpairs: state => state.aimodel.classpairs.results,
            buildings: state => state.building.buildings.results,
            building: state => state.building.selected_building,
        }),
        /**
         * 推論実行モードかチェック
         */
        isPredictionMode: function() {
            return this.aimodelUtil != null ? this.aimodelUtil.isPredictionMode() && this.images.length != 0 : false
        },
        style() {
            return {
            // 図面タブ
            '--predicted-color': '#c9fffd',
            '--exported-color': '#ffcbd3',
            '--blank-color': '#ffffff00',
            '--separate-tab-deg': '0deg',
            // メニューアイコン
            '--footer-execute-icon-color': 'rgb(25, 118, 210)',
            }
        }
    },
    data() {
        return {
            tabs: 0,
            stage: null,
            container: null,
            layer: null,
            tr: null,
            targetImage: null,
            is_predicting: false,
            is_finish_selection: false,
            is_image_saving: false,
            images: [],
            file_names: [],
            aimodelUtil: null,
            thresh_score_min: 0,
            thresh_score_max: 0,
            DRAG_TYPE: {
                NORMAL: 0,          // 通常
                DRAWING_BBOX: 1,    // バウンディングボックス描画
            },
            drag_mode: 0,

            show_progress: false,

            is_exporting: false,
            selectionRect: null,
            selection_x1: 0,
            selection_y1: 0,
            selection_x2: 0,
            selection_y2: 0,

            is_show_label: true,
            is_show_pair: false,
            is_show_ocr_label: false,

            selected_bbox: null,
            selected_class: [],
            showMenu: false,
            menu_x: 0,
            menu_y: 0,
            thumbnail_size: 30,

            clickEvent: null,

            search: '',
            headers: [
                {
                    text: this.$t('common.thumbnail'),
                    sortable: false,
                    value: 'thumbnail',
                },
                {
                    text: this.$t('common.color'),
                    sortable: false,
                    value: 'color',
                },
                {
                    text: this.$t('class.name'),
                    sortable: false,
                    value: 'name',
                },
                {
                    text: this.$t('class.common_name'),
                    sortable: false,
                    value: 'common_name',
                },
            ],

            footer_menu_items: [
                { id: 0, title: this.$t('inference.bulk_delete'), icon: 'mdi-delete', color:"error" },
                { id: 5, title: this.$t('inference.area_delete'), icon: 'mdi-vector-square-remove', color:"error" },
                { id: 1, title: this.$t('aimodel.create_annotation'), icon: 'mdi-vector-square', color:"normal" },
                { id: 6, title: this.$t('common.save_image_all'), icon: 'mdi-image-multiple', color:"normal" },
                { id: 2, title: this.$t('common.save_image'), icon: 'mdi-file-image', color:"normal" },
                { id: 7, title: this.$t('common.duplication'), icon: 'mdi-content-duplicate', color:"normal" },
                { id: 3, title: this.$t('common.undo'), icon: 'mdi-undo', color:"normal" },
                { id: 4, title: this.$t('common.redo'), icon: 'mdi-redo', color:"normal" },
            ],

            display_menu_item: [
                { id: 0, title: this.$t('inference.show_label'), state: "is_show_label"},
                { id: 1, title: this.$t('class.pair'), state: "is_show_pair"},
                { id: 2, title: this.$t('ocr.show'), state: "is_show_ocr_label"},
            ],

            predict_menu_items: [
                { id: 0, title: this.$t('inference.predict_menu.single_page_all'), icon: 'mdi-file-outline', color:"normal" },
                { id: 1, title: this.$t('inference.predict_menu.single_page_rect'), icon: 'mdi-vector-square', color:"normal" },
                { id: 2, title: this.$t('inference.predict_menu.multi_page'), icon: 'mdi-file-multiple-outline', color:"normal" },
                //{ id: 3, title: this.$t('inference.predict_menu.cancel'), icon: 'mdi-cancel', color:"error" },
            ],

            export_menu_items: [
                { id: 0, title: this.$t('inference.export_menu.single_page_all'), icon: 'mdi-file-outline', color:"normal" },
                { id: 1, title: this.$t('inference.export_menu.single_page_rect'), icon: 'mdi-vector-square', color:"normal" },
                { id: 2, title: this.$t('inference.export_menu.multi_page'), icon: 'mdi-file-multiple-outline', color:"normal" },
            ],

            // 推論・エクスポートメニュー
            footer_menu_selection: {predict: 0, export: 0},
            cancel_button_disabled: false,  // キャンセルボタン

            // 一括削除
            showAllInferenceResultsDeleteDialog: false,
            deleteAllInferResultsMessage: {
                title: this.$t('inference.bulk_delete'),
                message: this.$t('inference.delete_dialog.bulk_message'),
            },

            // 範囲選択削除
            is_area_deleting: false,
            showAreaInferenceResultsDeleteDialog: false,
            deleteAreaInferResultsMessage: {
                title: this.$t('inference.area_delete'),
                message: this.$t('inference.delete_dialog.area_message'),
            },

            // ファイル名入力
            showInputFileNameDialog: false,
            export_type: 0,
            export_file_name: "",

            current_select_class: null,

            // クラス表示
            class_tabs: 0,
            list_classes: [],
            // 学習済み・未学習クラス
            learned_classes: [],
            not_learned_classes: [],

            // 操作フラグ
            isPredicted: [],
            isExported: [],

            /**
             * 物件管理用に追加
             */
            selected_model: {},         // 選択中のモデル
            selected_model_id: '',      // 選択中のモデルID
            selected_building: {},      // 選択中の物件
            is_annotation: false,       // アノテーション表示
            is_bbox_empty: true,
            saveImages: {},             // 保存する画像データ
            predictions: [],            // 表示中の推論データ一覧

            process_stop_flag: false,   // 推論中止フラグ

            // バウンディングボックスの規定サイズ
            default_box_width: 20,
            default_box_height: 20,

            // 備考検索
            remarks: [[], []],        // 選択している備考
            remarks_item: [[], []],   // 選択肢
            remarks_state: [false, false],  // 備考検索フィールドの表示

        }
    },
    mounted() {
        this.init()
        this.setSelectedDataInfo({}, false)
        window.addEventListener('resize', this.handleResize)

        // フィルタの初期値設定
        this.thresh_score_min = localStorage.getItem('score_thresh_min') != null ? localStorage.getItem('score_thresh_min') : 30
        this.thresh_score_max = localStorage.getItem('score_thresh_max') != null ? localStorage.getItem('score_thresh_max') : 100

        // OCR結果のON/OFF
        var value = localStorage.getItem('show_ocr_result')
        this.is_show_ocr_label = (value != null && value == 'true') ? true : false

        // ラベル表示のON/OFF
        value = localStorage.getItem('show_result')
        this.is_show_label = (value != null && value == 'true') ? true : false

        // クラスペア表示のON/OFF
        value = localStorage.getItem('show_pair')
        this.is_show_pair = (value != null && value == 'true') ? true : false

        // ボックスサイズ
        this.default_box_width = localStorage.getItem('default_box_width') != null ? Number(localStorage.getItem('default_box_width')) : 20
        this.default_box_height = localStorage.getItem('default_box_height') != null ? Number(localStorage.getItem('default_box_height')) : 20

        // クラス一覧の初期化
        this.initialClassData()
        // 初期表示は学習済みクラス
        this.setClassData(0)
    },
    beforeDestroy: function () {
        window.removeEventListener('resize', this.handleResize)
    },
    watch: {
        // しきい値変更
        thresh_score_min: function () {
            this.aimodelUtil.thresh_score_min = this.thresh_score_min
            this.aimodelUtil.filterByThreshScore()
            localStorage.setItem("score_thresh_min", this.thresh_score_min)
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
        },
        thresh_score_max: function () {
            this.aimodelUtil.thresh_score_max = this.thresh_score_max
            this.aimodelUtil.filterByThreshScore()
            localStorage.setItem("score_thresh_max", this.thresh_score_max)
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
        },
        // ドラッグモード変更
        drag_mode: function () {
            this.stage.container().style.cursor = this.drag_mode == this.DRAG_TYPE.NORMAL ? 'move': 'crosshair';
            this.reflectDraggable()
        },
        // メニューの表示・非表示切り替え
        showMenu: function() {
            if (this.showMenu == false) {
                if (this.selected_bbox) {
                    // クラス未選択の場合は削除
                    var label = this.selected_bbox.getAttr('label')
                    if ( label == this.aimodelUtil.NO_CLASS_LABEL) {
                        this.resetTransformer(this.selected_bbox)
                        this.aimodelUtil.deleteBbox(this.selected_bbox)
                        this.selected_bbox = null
                        this.selected_class = []
                        // コンテナにフォーカス
                        this.stage.container().focus({ preventScroll: true })
                    } else {
                        // アノテーションデータ生成用に、editedフラグを設定
                        this.selected_bbox.setAttr('edited', true)
                        // REST APIにてバウンディングボックスを更新
                        this.updateBBoxRestAPI()

                        // ラベル非表示モードの場合、クリックされた時にだけ
                        // ラベルを表示する
                        if (this.is_show_label == false) {
                            this.aimodelUtil.showBboxLabel(this.selected_bbox, false)
                        }
                    }
                }
            } else {
                // 既存のバウンディングボックスの選択時に選択されたクラスの位置に
                // スクロールする
                if (this.selected_bbox) {
                    // クラス未選択の場合は削除
                    label = this.selected_bbox.getAttr('label')

                    // クラス選択有り
                    if (label != this.aimodelUtil.NO_CLASS_LABEL) {
                        // 選択クラスのタブを表示する
                        this.changeSelectBox(this.selected_class[0])
                        // メニューを表示させるため待つ
                        setTimeout(() => {
                            var selected_item = document.querySelector('.v-data-table__selected')
                            if (selected_item) {
                                this.$vuetify.goTo(selected_item.offsetTop, { container: this.$refs.menu_card })
                            }
                        }, 100)

                    }
                    // 最後に選択したクラスにスクロール
                    else if (this.current_select_class) {
                        // 選択クラスのタブを表示する
                        this.changeSelectBox(this.current_select_class)
                        this.selected_class = [this.current_select_class]
                        setTimeout(() => {
                            var selected_item = document.querySelector('.v-data-table__selected')
                            if (selected_item) {
                                this.$vuetify.goTo(selected_item.offsetTop, { container: this.$refs.menu_card })
                            }
                        }, 100)
                    }
                    // クラス未選択は、一番上にスクロール
                    else {
                        var menu_card = this.$refs.menu_card
                        if (typeof menu_card !== "undefined") {
                            this.$vuetify.goTo(0, { container: this.$refs.menu_card })
                        }
                    }
                }
            }
        },
        is_show_ocr_label: function() {
            this.aimodelUtil.showOCRLabel(this.is_show_ocr_label)
            localStorage.setItem("show_ocr_result", this.is_show_ocr_label);
        },
        is_show_label: function() {
            this.aimodelUtil.showLabel(this.is_show_label)
            localStorage.setItem("show_result", this.is_show_label);
        },
        is_show_pair: function() {
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
            localStorage.setItem("show_pair", this.is_show_pair);
        },
        default_box_height: function() {
            localStorage.setItem("default_box_height", this.default_box_height)
        },
        default_box_width: function() {
            localStorage.setItem("default_box_width", this.default_box_width)
        },

        // クラスタブ変更
        class_tabs: function(newTab) {
            this.setClassData(newTab)
        },
        aimodel: function() {
            // クラス一覧でクラスの追加・編集・削除があった場合
            this.initialClassData()
            this.setClassData(this.class_tabs)
        },
        building: function() {
            this.selected_building = this.building
        },
        selected_model_id: function(newId) {
            this.getAiModelInformation(newId)
        },
        process_stop_flag: function(flag) {
            // aimode;Utilにフラグを設定
            this.aimodelUtil.process_stop = flag
        },

        remarks: function() {
            // 選択した備考でクラス情報を検索
            if (this.class_tabs == 0) {
                this.list_classes = this.$Utils.serachClassFromRemarks(this.learned_classes, this.remarks)
            } else {
                this.list_classes = this.$Utils.serachClassFromRemarks(this.not_learned_classes, this.remarks)
            }
        },

    },
    methods: {
        canvas_width() {
            return document.documentElement.clientWidth*0.92
        },
        canvas_height() {
            return document.documentElement.clientHeight*0.85
        },

        // ドラッグモードの変更可否
        isModeToggleDisabled() {
            return this.is_predicting || this.is_exporting || this.is_area_deleting || this.showMenu
        },

        // キャンバス初期化
        init() {
            // ステージ生成
            this.stage = new Konva.Stage({
                container: 'container',   // id of container <div>
                width: this.canvas_width(),
                height: this.canvas_height(),
                draggable: true,
            })

            // 右ボタンメニューを無効化
            document.oncontextmenu = function() { return false; }

            // カーソル設定
            this.stage.container().style.cursor = this.drag_mode == this.DRAG_TYPE.NORMAL ? 'move': 'crosshair';

            this.initKeyEvent()
            this.initMouseEvent()
            this.initZoomEvent()

            // レイヤ生成
            this.layer = new Konva.Layer();

            // ステージにレイヤ追加
            this.stage.add(this.layer)

            // aimodel util生成
            this.initAIModelUtil()
        },
        /**
         * メニューを強制的に更新する（UNDO/REDOの状態反映）
         */
        updateMenuItem() {
            this.footer_menu_items = _.cloneDeep(this.footer_menu_items)
        },
        /**
         * モデルファイルが登録されているかどうか
         */
        is_model_file_exist() {
            return this.aimodel.model_files.length != 0
        },
        /**
         * バウンディングボックス移動用のUNDOを登録
         * @param {node} bbox 移動UNDOを登録するバウンディングボックス
         */
        addMoveUndoFunc(bbox) {
            this.aimodelUtil.addUndo(this.tabs,{
                type: this.aimodelUtil.UNDO_MOVE,
                data: bbox,
                info: this.aimodelUtil.oldBBoxInfo
            })
            this.aimodelUtil.resetRedoObject(this.tabs)
        },
        /**
         * クラスのインデックス取得
         * @param {String} label クラス名
         */
        getClassIndex(label) {
            for (var i=0; i<this.aimodel.classes.length; i++) {
                if (this.aimodel.classes[i].name == label) return i
            }
            return -1
        },
        /**
         * クラスオブジェクト取得
         * @param {Sring} label クラス名
         */
        getClass(label) {
            var cls =  this.aimodel.classes.find(cls => cls.name ==  label)
            if (typeof cls !== "undefined") {
                return cls
            } else {
                return null
            }
        },
        // クラス色
        getClassColor(label) {
            var cls = this.getClass(label)
            if (typeof cls !== "undefined") {
                return cls.color
            } else {
                return 'gray'
            }
        },
        // aimodel util生成
        async initAIModelUtil() {

            this.aimodelUtil = new AIModelUtil(this.aimodel, this.building, this.stage, this.layer)

            this.aimodelUtil.image = this.targetImage
            this.aimodelUtil.thresh_score_min = this.thresh_score_min
            this.aimodelUtil.thresh_score_max = this.thresh_score_max
            this.aimodelUtil.is_show_label = this.is_show_label
            this.aimodelUtil.is_show_pair = this.is_show_pair
            this.aimodelUtil.is_show_ocr_label = this.is_show_ocr_label

            // プログレス表示非表示ファンクション
            this.aimodelUtil.showProgressFunc = this.showProgress

            // 更新処理
            this.aimodelUtil.updateBBoxRestAPIFunc = this.updateBBoxRestAPI

            // 移動UNDO登録用の関数
            this.aimodelUtil.addMoveUndoFunc = this.addMoveUndoFunc

            // メニューのUNOD/REDOの状態更新
            this.aimodelUtil.updateMenuItemFunc = this.updateMenuItem
        },
        handleResize() {
            // 画面リサイズでStageのサイズを調整する
            if (this.stage) {
                this.stage.setAttrs({
                    width: this.canvas_width(),
                    height: this.canvas_height()
                })
            }
        },
        /**
         * フッターメニュー選択
         * @param {Int} index メニューインデックス
         */
        selectFooterMenu(index) {
            this.setFocusContainer()
            switch (index) {
            case 0:
                // 推論結果の一括削除
                this.showAllInferenceResultsDeleteDialog = true
                break
            case 1:
                // アノテーション生成

                // アノテーションデータの生成が必要かチェック
                // 手動で追加されたバウンディングボックス（score=1.0）
                var bboxes = this.layer.getChildren(function(node){
                    return node.hasName('bbox') && node.getAttr('edited') == true
                });
                if (bboxes.length == 0 && !(this.tabs in this.aimodelUtil.deleted_bbox_pos)) {
                    this.$refs.snackView.showError(this.$t('aimodel.no_annotation_data'))
                    return
                }

                this.createAnnotations()
                break
            case 2:
                // 画像保存
                this.save_image()
                break
            case 3:
                // 元に戻す
                this.undo()
                break
            case 4:
                // やり直す
                this.redo()
                break
            case 5:
                // 範囲選択削除
                this.executeAreaDelete()
                break
            case 6:
                // 一括画像保存
                this.saveImageAll()
                break
            case 7:
                // 複製
                this.duplicatePrediction()
                break
            }
        },

        /**
         * 推論メニュー選択
         * @param {Int} index メニューインデックス
         */
         selectPredictMenu(index) {
            this.setFocusContainer()
            switch (index) {
            case 0:
                // 現在の図面全体を推論
                this.execute_prediction_whole()
                break
            case 1:
                // 現在の図面を範囲選択して推論
                this.execute_prediction()
                break
            case 2:
                // 開いている図面全てで推論
                this.execute_predict_all()
                break
            case 3:
                // 中止
                this.process_stop()
                break
            }
         },

        /**
         * エクスポートメニュー選択
         * @param {Int} index メニューインデックス
         */
         selectExportMenu(index) {
            this.setFocusContainer()
            this.export_type = index
            this.showInputFileNameDialog = true
        },

        /**
         * 推論・エクスポート実行ボタン
         * @param {Number} menu メニュータイプ
         */
        executeFooterMenu(menu) {
            if (menu == 0) {
                if (!this.is_predicting) {
                    this.selectPredictMenu(this.footer_menu_selection.predict)
                }
            } else {
                if (!this.is_exporting) {
                    this.selectExportMenu(this.footer_menu_selection.export)
                }
            }
        },

        /**
         *
         * @param {Int} index
         */
         isUndoRedoMenuEnabled: function(index) {
            if (index == 3) {
                if (this.tabs in this.aimodelUtil.undo) {
                    return this.aimodelUtil.undo[this.tabs].length != 0
                }
                return false

            } else if (index == 4) {
                if (this.tabs in this.aimodelUtil.redo) {
                    return this.aimodelUtil.redo[this.tabs].length != 0
                }
                return false
            }
            return true
        },

        /**
         * 推論メニューの有効化
         * @param {Int} index
         */
        isPredictMenuEnabled: function(index) {
            let state = true
            switch (index) {
            case 3:
                // 中止ボタン
                state = this.cancel_button_disabled
                break
            default:
                // 各推論実行
                // 推論実行中は実行不可
                state = !this.is_predicting
            }
            return state
        },

        // レイヤをリセット
        resetLayer() {
            // 既存の要素を削除
            if (this.selectionRect) {
                this.selectionRect.destroy()
                this.selectionRect = null
            }
            this.layer.removeChildren()
        },
        /**
         * 画像選択完了時に、画像を設定する
         * @param {HtmlImageElement} images 選択された画像
         * @param {String} file_names 選択された画像ファイル名
         */
        async setImages(images, file_names) {
            this.images = images
            this.file_names = file_names

            if (!await this.createInitialPredictionRecord()) {
                // DB登録エラーを通知
                this.$emit('importFileError')
                return
            }
            //this.aimodelUtil.predictions = {}
            this.aimodelUtil.annotations = null
            this.aimodelUtil.undo = {}
            this.aimodelUtil.redo = {}
            this.deleted_bbox_pos = {}

            document.title = this.file_names[0]

            // 既存の要素を削除
            this.resetLayer()

            // 図面イメージ描画
            await this.drawImage(0)

            // 選択タブを1ページ目に設定
            this.tabs = 0

            // 描画されているボックスの数からモデル変更可否を設定
            this.setBBoxState()

            // 操作状態を初期化
            this.initialOperationState(this.images.length)
        },
        // 推論情報を設定する
        // 推論一覧選択時
        async setPrediction(prediction) {
            this.showProgress(true)
            // 選択タブを1ページ目に設定
            this.tabs = 0
            this.predictions = [prediction]

            // 推論の物件とAIモデルを設定
            await this.setSelectedDataInfo(prediction, false)

            this.images = [prediction.image]
            this.file_names = [prediction.file_name]
            // 推論情報を描画
            await this.drawInitData(prediction, true)
            this.showProgress(false)


        },
        // アノテーション情報を設定する
        // アノテーション一覧選択時
        async setAnnotation(annotation) {
            this.showProgress(true)
            this.predictions = [annotation]
            await this.setSelectedDataInfo(annotation, true)

            this.images = [annotation.image]
            this.file_names = [annotation.file_name]
            // アノテーション情報を描画
            await this.drawInitData(annotation, false)
            this.showProgress(false)
        },
        // 推論情報を設定する
        // 一括推論表示
        async setPredictions(predictions) {
            this.showProgress(true)
            this.tabs = 0
            this.predictions = predictions
            // 推論の物件とAIモデルを設定
            await this.setSelectedDataInfo(predictions[0], false)

            this.images = []
            this.file_names = []
            this.aimodelUtil.predictions = {}
            // aimodelUtilに設定する情報を作成
            let setUtilData = [];
            predictions.map((prediction) => (
                this.images.push(prediction.image),
                this.file_names.push(prediction.file_name),
                setUtilData.push({id: prediction.id, data: prediction.prediction})
            ))
            await this.drawInitData(setUtilData, true)
            this.showProgress(false)
        },

        /**
         * 取得した情報を描画する
         */
        async drawInitData(data, is_prediction) {
            let toString = Object.prototype.toString

            if (is_prediction) {
                if (toString.call(data) === toString.call({})) {
                    data = [{id: data.id, data: data.prediction}]
                }
                this.aimodelUtil.predictions = data
                this.aimodelUtil.annotations = null
            } else {
                if (toString.call(data) === toString.call({})) {
                    data = [{id: data.id, data: data.annotation}]
                }
                this.aimodelUtil.predictions = null
                this.aimodelUtil.annotations = data
            }
            // aimodelUtilの設定
            this.aimodelUtil.undo = {}
            this.aimodelUtil.redo = {}
            this.deleted_bbox_pos = {}

            // タブ名
            document.title = this.file_names[0]

            // 既存の要素を削除
            this.resetLayer()
            // 図面イメージ描画
            await this.drawImage(0)
            // 描画中制御
            this.is_predicting = true
            // バウンディングボックスを描画
            if (is_prediction) {
                this.aimodelUtil.drawPrediction(0)
            } else {
                this.aimodelUtil.drawAnnotation(0)

            }
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
            // 描画されているボックスの数からモデル変更可否を設定
            this.setBBoxState()
            // ドラッグモードを反映
            this.reflectDraggable()
            // トランスフォーマー追加
            this.createTransformer()
            // 描画完了
            this.is_predicting = false

            // クラスリスト初期化
            this.current_select_class = null
            var menu_card = this.$refs.menu_card
            if (typeof menu_card !== "undefined") {
                this.$vuetify.goTo(0, { container: this.$refs.menu_card })
            }

            // 操作状態を初期化
            this.initialOperationState(this.images.length)
            // 推論済みのタブを設定
            if (is_prediction) {
                this.setPredictionState()
            }
        },

        /**
         * ファイル選択時に推論データを作成する
         */
        async createInitialPredictionRecord() {
            // レコードに登録する画像をクリア
            this.saveImages = {}
            try {
                // ページごとの画像を生成する
                for (let i=0; i<this.images.length; i++){
                    await this.drawImage(i)
                }
                // 取り込んだ図面の推論レコードを作成する
                const res = await this.aimodelUtil.createInitialPredictionBulk(this.saveImages)
                if ('response' in res && res.response.status != 200) {
                    // ファイル情報・キャンバスを初期化
                    this.images = []
                    this.file_names = []
                    this.init()
                    return false
                } else if (res.status == 200){
                    // 読込んだファイルを図面一覧に表示するために更新
                    await this.$store.dispatch('fetchPredictions', {building_id: this.building.id, page: 1, search: '' })
                    this.predictions = res.data
                    return true
                }
            }
            catch(err) {
                return false
            }
            finally {
                this.saveImages = {}
            }
            return true
        },

        /**
         * 表示するデータの情報を取得する
         * @param {object} data 設定されたデータ
         * @param {boolean} isAnnotation アノテーションの表示
         */
        async setSelectedDataInfo(data, isAnnotation) {
            this.is_annotation = isAnnotation
            if (data.building) {
                this.selected_building = this.buildings.find(building => building.id == data.building)
            } else {
                this.selected_building = this.building
            }
            if (data.ai_model) {
                this.selected_model_id = data.ai_model
            } else {
                this.selected_model_id = this.aimodel.id
            }
            await this.getAiModelInformation(this.selected_model_id)
        },

        /**
         * AIモデル選択時にモデル情報を再取得する
         * @param {string} modelId AIモデルのUUID
         */
        async getAiModelInformation(modelId) {
            // 選択したAIモデルをstateにセット
            await this.$store.dispatch('reloadSelectedAiModel', modelId)
            await this.$store.dispatch('fetchAiModelClassPair', { model_id: modelId })
            this.aimodelUtil.aimodel = this.aimodel
            this.aimodelUtil.tf_model = null
            if (this.predictions.length != 0) {
                this.predictions[this.tabs].ai_model = modelId
            }
        },

        /**
         * キャンバス上のバウンディングボックスの数でモデル変更可否を決める
         * しきい値で非表示になっているボックスもカウントする
         */
        setBBoxState() {
            let boxCount = this.aimodelUtil.getBBoxCount()
            this.is_bbox_empty = boxCount === 0
        },

        // キーボードイベント設定
        initKeyEvent() {

            this.stage.container().addEventListener('keydown', (e)=>{
              var keyCode = e.key

                // Dキー
                // ドラッグモード
                if (keyCode == 'd') {
                    this.drag_mode = 0
                }
                // Bキー:
                // バウンディングボックス生成モード
                if (keyCode == 'b') {
                    this.drag_mode = 1
                }
                // 削除ボタン
                if (keyCode === 'Delete' || keyCode === 'Backspace') {
                    // 選択されているバウンディングボックスを
                    // 削除する
                    if (this.selected_bbox) {
                        this.aimodelUtil.addDeletedBboxForAnnotation(this.tabs, this.selected_bbox)
                        this.resetTransformer(this.selected_bbox)
                        this.aimodelUtil.deleteBbox(this.selected_bbox)
                        this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)

                        // UNDO登録
                        this.aimodelUtil.addUndo(this.tabs, {type:this.aimodelUtil.UNDO_DELETE, data:_.cloneDeep(this.selected_bbox)})
                        this.aimodelUtil.resetRedoObject(this.tabs)

                        this.selected_bbox = null

                        this.updateBBoxRestAPI()

                        // メニュー非表示
                        setTimeout(() => {
                            this.showMenu = false
                        })
                    }
                }

                // Ctrl同時押し
                if(e.ctrlKey) {
                    // Zキー
                    // UNDO
                    if(e.code === "KeyZ"){
                        this.undo()
                    }
                    // Yキー
                    // REDO
                    if(e.code === "KeyY"){
                        this.redo()
                    }
                }

                e.preventDefault()
            })
        },
        // クリックイベント設定
        initMouseEvent() {

            // ステージクリック
            this.stage.on('mousedown', (e) => {

                if (this.targetImage == null) return
                if (this.is_finish_selection) return
                if (this.selected_bbox) return

                // 推論・エクスポート・選択範囲削除の範囲選択
                if (this.is_exporting || this.is_area_deleting || (this.is_predicting && this.aimodel.image_tiling)) {

                    // 選択用矩形
                    if (this.selectionRect == null) {
                        this.selectionRect = new Konva.Rect({
                            fill: 'rgba(0,0,255,0.5)',
                            visible: false,
                        })
                        this.layer.add(this.selectionRect)
                    }

                    e.evt.preventDefault();
                    this.selection_x1 = this.stage.getRelativePointerPosition().x
                    this.selection_y1 = this.stage.getRelativePointerPosition().y
                    this.selection_x2 = this.stage.getRelativePointerPosition().x
                    this.selection_y2 = this.stage.getRelativePointerPosition().y

                    this.selectionRect.visible(true)
                    this.selectionRect.width(0)
                    this.selectionRect.height(0)
                }
                // バウンディングボックス描画
                else if (this.drag_mode == this.DRAG_TYPE.DRAWING_BBOX) {
                    // 作図したBBOXが表示されるように100に変更
                    this.thresh_score_max = 100
                    this.aimodelUtil.createNewBbox()
                }
            })
            this.stage.on('mousemove', (e) => {
                if (this.targetImage == null) return
                if (this.is_finish_selection) return

                // 推論・エクスポート・選択範囲削除の範囲選択
                if (this.is_exporting || this.is_area_deleting || (this.is_predicting && this.aimodel.image_tiling)) {
                    if (this.selectionRect == null) return
                    if (!this.selectionRect.visible()) return

                    e.evt.preventDefault();
                    this.selection_x2  = this.stage.getRelativePointerPosition().x;
                    this.selection_y2  = this.stage.getRelativePointerPosition().y;

                    this.selectionRect.setAttrs({
                        x: Math.min(this.selection_x1, this.selection_x2),
                        y: Math.min(this.selection_y1, this.selection_y2),
                        width: Math.abs(this.selection_x2 - this.selection_x1),
                        height: Math.abs(this.selection_y2 - this.selection_y1),
                    });
                }
                // バウンディングボックス描画
                else if (this.drag_mode == this.DRAG_TYPE.DRAWING_BBOX) {
                    this.aimodelUtil.drawingNewBbox()
                }
            })
            this.stage.on('mouseup', async (e) => {
                if (this.targetImage == null) return
                if (this.is_finish_selection) return
                if (this.selected_bbox) {
                    this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
                    return
                }
                // エクスポートの範囲選択
                if (this.is_exporting) {
                    if (e.evt.button == 2) return
                    this.is_finish_selection = true
                    e.evt.preventDefault();
                    // update visibility in timeout, so we can check it in click event
                    setTimeout(() => {
                        this.selectionRect.visible(false);
                    })
                    // エクスポート処理
                    this.excecute_export_main(1)
                }
                // 推論実行
                else if (this.is_predicting && this.aimodel.image_tiling) {
                    if (e.evt.button == 2) return
                    // 範囲選択完了フラグ
                    this.is_finish_selection = true
                    // 推論状況が確認できるようにステージのドラッグを許可
                    this.stage.setAttr('draggable', true)

                    e.evt.preventDefault();
                    // update visibility in timeout, so we can check it in click event
                    setTimeout(() => {
                        this.selectionRect.visible(false);
                    })
                    // 推論処理
                    this.process_stop_flag = false
                    await this.execute_prediction_main()
                }
                // 選択範囲削除
                else if (this.is_area_deleting) {
                    if (e.evt.button == 2) return
                    let selectedBboxes = this.aimodelUtil.collectSelectedBboxes(this.selectionRect)
                    if (selectedBboxes.length == 0) {
                        this.$refs.snackView.showError(this.$t('aimodel.no_selected_data'))
                        this.closeAreaInferenceResultsDialog()
                    } else {
                        this.showAreaInferenceResultsDeleteDialog = true
                    }
                }
                // BBOX作図
                else if (this.drag_mode == this.DRAG_TYPE.DRAWING_BBOX) {

                    this.selected_bbox = this.aimodelUtil.createdNewBbox()
                    let box_width = this.selected_bbox.getAttr('width')
                    let box_height = this.selected_bbox.getAttr('height')
                    if (box_width == 0 && box_height == 0) {
                        // クリックでの作図
                        this.aimodelUtil.deleteBbox(this.selected_bbox)
                        let offset = {x: this.default_box_width, y: this.default_box_height}
                        this.aimodelUtil.createNewBbox(offset)
                        this.selected_bbox = this.aimodelUtil.createdNewBbox()
                    }
                    this.createTransformer()

                    // メニュー表示
                    this.setMenu(e.evt, this.selected_bbox)
                    setTimeout(() => {
                        this.showMenu = true
                    })
                }

            })
            // ステージクリック
            this.stage.on('click tap', (e) => {
                if (this.is_exporting || this.is_area_deleting || (this.is_predicting && this.aimodel.image_tiling)) {
                    // 推論・エクスポート・選択範囲削除の範囲選択中
                    // マウスの右ボタン押下時はキャンセル
                    if (e.evt.button == 2) {
                        this.stage.container().style.cursor = this.drag_mode == this.DRAG_TYPE.NORMAL ? 'move': 'crosshair';
                        this.reflectDraggable()

                        if (this.selectionRect) {
                            this.selectionRect.visible(false)
                        }

                        this.is_exporting = false
                        this.is_predicting = false
                        this.is_area_deleting = false

                        this.showProgress(false)

                        this.is_finish_selection = false
                        e.evt.preventDefault()
                    }
                    return
                }

                if (this.drag_mode == this.DRAG_TYPE.DRAWING_BBOX) {
                    return
                }

                // ステージのクリックで矩形の選択解除
                if (e.target === this.stage || e.target.hasName('image')) {
                    if(e.evt.button == 0) {
                        this.showMenu = false
                    }
                    // ラベル非表示モードの場合、クリックされた時にだけ
                    // ラベルを表示する
                    if (this.is_show_label == false) {
                        this.aimodelUtil.showBboxLabel(this.selected_bbox, false)
                    }

                    // バウンディングボックスのドラッグを無効にする
                    if (this.selected_bbox != null) {
                        let label = this.selected_bbox.getAttr('label')
                        // 作図途中のバウンディングボックスの場合は削除
                        if ( label == this.aimodelUtil.NO_CLASS_LABEL) {
                            this.resetTransformer(this.selected_bbox)
                            this.aimodelUtil.deleteBbox(this.selected_bbox)
                        }
                        this.selected_bbox.setAttr('draggable', false)
                        this.selected_bbox = null
                        this.selected_class = []
                    }

                    if (this.tr == null) {
                        return
                    }

                    this.tr.nodes([]);

                    if(e.evt.button == 2) {
                        // バウンディングボックスを作成
                        let offset = {x: this.default_box_width, y: this.default_box_height}
                        this.aimodelUtil.createNewBbox(offset)
                        this.selected_bbox = this.aimodelUtil.createdNewBbox()
                        this.createTransformer()
                        this.thresh_score_max = 100
                        // メニュー表示
                        this.setMenu(e.evt, this.selected_bbox)
                        setTimeout(() => {
                            this.showMenu = true
                        })
                    }
                    return;
                }

                // バウンディングボックスが選択されていなければ処理終了
                if (!e.target.hasName('bbox')) {
                    this.showMenu = false
                    return;
                }

                const isSelected = this.tr.nodes().indexOf(e.target) >= 0;

                // 未選択であれば選択
                if (!isSelected && this.selected_bbox == null) {
                    // 選択されたBboxを保持
                    this.selected_bbox = e.target
                    this.selected_bbox.setAttr('draggable', true)
                    this.selected_class = [this.getClass(e.target.getAttr('label'))]

                    this.tr.nodes([e.target])

                    // メニュー表示
                    if (e.evt.button == 2) {
                        this.setMenu(e.evt, this.selected_bbox)
                        setTimeout(() => {
                            this.showMenu = true
                        })
                        // クラスタブの切り替え
                        this.changeSelectBox(this.selected_class[0])
                        // ラベル取得
                        var label = this.selected_bbox.getAttr('label')
                        // ラベル位置にスクロール
                        if (label != this.aimodelUtil.NO_CLASS_LABEL) {
                            setTimeout(() => {
                                var selected_item = document.querySelector('.v-data-table__selected')
                                if (selected_item) {
                                    this.$vuetify.goTo(selected_item.offsetTop, { container: this.$refs.menu_card })
                                }
                            }, 100)
                        }
                    }

                    // ラベル非表示モードの場合、クリックされた時にだけ
                    // ラベルを表示する
                    if (this.is_show_label == false) {
                        this.aimodelUtil.showBboxLabel(this.selected_bbox, true)
                    }

                }
                // 未選択かつ別のバウンディングボックスが選択中
                else if (!isSelected && this.selected_bbox != null) {
                    // 選択中のバウンディングボックスのラベル表示切り替え
                    if (this.is_show_label == false) {
                        this.aimodelUtil.showBboxLabel(this.selected_bbox, false)
                    }
                    // 選択中のバウンディングボックス
                    let label = this.selected_bbox.getAttr('label')
                    if ( label == this.aimodelUtil.NO_CLASS_LABEL) {
                        this.resetTransformer(this.selected_bbox)
                        this.aimodelUtil.deleteBbox(this.selected_bbox)
                    }
                    this.selected_bbox.setAttr('draggable', false)
                    this.resetTransformer(this.selected_bbox)

                    // 選択されたBboxを保持
                    this.selected_bbox = e.target
                    this.selected_bbox.setAttr('draggable', true)
                    this.selected_class = [this.getClass(e.target.getAttr('label'))]
                    this.tr.nodes([e.target])

                    if (e.evt.button == 2) {
                        // メニュー表示
                        this.setMenu(e.evt, this.selected_bbox)
                        setTimeout(() => {
                            this.showMenu = true
                        })
                        // クラスタブの切り替え
                        this.changeSelectBox(this.selected_class[0])
                        // ラベル取得
                        label = this.selected_bbox.getAttr('label')
                        // ラベル位置にスクロール
                        if (label != this.aimodelUtil.NO_CLASS_LABEL) {
                            setTimeout(() => {
                                var selected_item = document.querySelector('.v-data-table__selected')
                                if (selected_item) {
                                    this.$vuetify.goTo(selected_item.offsetTop, { container: this.$refs.menu_card })
                                }
                            }, 100)
                        }
                        // クラス未選択は、一番上にスクロール
                        else {
                            var menu_card = this.$refs.menu_card
                            if (typeof menu_card !== "undefined") {
                                this.$vuetify.goTo(0, { container: this.$refs.menu_card })
                            }
                        }
                    } else {
                        this.showMenu = false
                    }

                    // ラベル非表示モードの場合、クリックされた時にだけ
                    // ラベルを表示する
                    if (this.is_show_label == false) {
                        this.aimodelUtil.showBboxLabel(this.selected_bbox, true)
                    }
                }
                // 選択があれば選択解除
                else if (isSelected) {
                    // ラベル非表示モードの場合、クリックされた時にだけ
                    // ラベルを表示する
                    if (e.evt.button == 2 && !this.showMenu) {
                        this.setMenu(e.evt, this.selected_bbox)
                        setTimeout(() => {
                            this.showMenu = true
                        })
                    } else {
                        if (this.is_show_label == false) {
                            this.aimodelUtil.showBboxLabel(this.selected_bbox, false)
                        }
                        this.showMenu = false
                        this.resetTransformer(e.target)
                        this.selected_bbox.setAttr('draggable', false)
                        this.selected_bbox = null
                        this.selected_class = []
                    }
                }
            });

        },
        // トランスフォーマー初期化
        resetTransformer(bbox) {
            // コピー生成
            const nodes = this.tr.nodes().slice();
            // 選択されたものを削除
            nodes.splice(nodes.indexOf(bbox), 1);
            this.tr.nodes(nodes);
        },
        // ステージzoom設定
        initZoomEvent() {
            var scaleBy = 1.1;
            this.stage.on('wheel', (e) => {
                // stop default scrolling
                e.evt.preventDefault();

                var oldScale = this.stage.scaleX();
                var pointer = this.stage.getPointerPosition();

                var mousePointTo = {
                    x: (pointer.x - this.stage.x()) / oldScale,
                    y: (pointer.y - this.stage.y()) / oldScale,
                };

                // how to scale? Zoom in? Or zoom out?
                let direction = e.evt.deltaY > 0 ? -1 : 1;

                // when we zoom on trackpad, e.evt.ctrlKey is true
                // in that case lets revert direction
                if (e.evt.ctrlKey) {
                    direction = -direction;
                }

                var newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;

                this.stage.scale({ x: newScale, y: newScale });

                var newPos = {
                    x: pointer.x - mousePointTo.x * newScale,
                    y: pointer.y - mousePointTo.y * newScale,
                };

                this.stage.position(newPos);
            });
        },
        // タブ選択
        async onTabSelected(index) {
            // ボックスの選択状態を初期化
            if (this.selected_bbox != null) {
                this.selected_bbox.setAttr('draggable', false)
            }
            this.selected_bbox = null
            // クラス選択情報を初期化
            this.selected_class = []
            this.current_select_class = null

            // 選択された推論のモデル情報を設定
            this.selected_model_id = this.predictions[index].ai_model

            document.title = this.file_names[index]

            // 既存の要素を削除
            this.resetLayer()
            this.showMenu = false
            await this.drawImage(index)

            this.aimodelUtil.drawPrediction(index)
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)

            // モデル変更可否を設定
            this.setBBoxState()
            // ドラッグモードを反映
            this.reflectDraggable()
            // トランスフォーマー追加
            this.createTransformer()
        },
        // 図面イメージ描画
        drawImage(index) {

            return new Promise((resolve, reject) => {
                this.targetImage = new Image();
                this.targetImage.crossOrigin = 'anonymous'

                this.targetImage.onload = () => {
                    var backgroundImage = new Konva.Image({
                        name: 'image',
                        x: 0,
                        y: 0,
                        image: this.targetImage,
                    });
                    this.layer.add(backgroundImage);

                    this.aimodelUtil.image = this.targetImage
                    // レコード登録用に保持
                    this.saveImages[this.file_names[index]] = this.targetImage
                    // 画像サイズにでStageのスケールを調整
                    this.setStageScale()

                    resolve()
                }
                this.targetImage.onerror = (err) => {
                    reject(err)
                }

                // this.targetImage.src = this.image_url;
                this.targetImage.src = this.images[index]
            })

        },
        // ステージのスケール調整
        setStageScale() {
            const img_width = parseFloat(this.targetImage.width)
            const img_height = parseFloat(this.targetImage.height)

            var scale = 1.0
            this.stage.scale({ x:scale, y:scale })
            this.stage.position({ x:0, y:0 })

            var containerRect = this.$refs.container.getBoundingClientRect()
            var width = containerRect.width
            var height = containerRect.height

            var scale_x = 1.0
            if (img_width > width) {
                scale_x = parseFloat(width) / img_width
            }
            var scale_y = 1.0
            if (img_height > height) {
                scale_y = parseFloat(height) / img_height
            }

            scale = Math.min(scale_x, scale_y)
            this.stage.scale({ x:scale, y:scale })

            // センタリング
            var offset_x = (width - img_width*scale) / 2.0
            var offset_y = (height - img_height*scale) / 2.0

            this.stage.position({ x:offset_x, y:offset_y })
        },
        // 選択範囲を推論実行
        // execute prediction
        async execute_prediction() {
            this.setFocusContainer()
            this.showMenu = false
            this.is_exporting = false
            this.is_area_deleting = false
            this.process_stop_flag = false
            if (this.targetImage == null) {
                return
            }

            // 画像分割 有り
            // 範囲選択オペレーションに移行
            if (this.aimodel.image_tiling) {
                this.is_predicting = true
                this.stage.container().style.cursor = 'default'
                this.$refs.snackView.showSuccess(this.$t('aimodel.please_select_predict_area'))
                this.reflectDraggable(false)
                // 範囲選択オペレーションへ移行
            }
            // 画像分割 無し
            else {
                this.showProgress(true)
                this.is_predicting = true

                await this.aimodelUtil.predict(this.tabs, null, this.targetImage)
                this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)

                // サーバーに推論結果を送信
                this.aimodelUtil.createPrediction(this.tabs, this.file_names[this.tabs])

                // 描画されているボックスの数からモデル変更可否を設定
                this.setBBoxState()

                // トランスフォーマー追加
                this.createTransformer()
                this.reflectDraggable()
                this.is_predicting = false
                this.showProgress(false)
            }
        },
        // 図面全体で推論を実行
        async execute_prediction_whole() {
            // 推論オペレーションの開始
            this.is_finish_selection = true // 範囲選択完了フラグ
            this.setSelectStageAll()

            // 推論状況が確認できるようにステージのドラッグを許可
            this.stage.setAttr('draggable', true)
            this.process_stop_flag = false
            await this.execute_prediction_main()
        },
        // 全てのタブの図面で推論を実行する
        async execute_predict_all() {
            this.is_finish_selection = true // 範囲選択完了フラグ
            let current_model = this.aimodel
            this.process_stop_flag = false
            for (let i=0;i < this.file_names.length; i++) {
                if (this.process_stop_flag) {
                    return
                }
                // 表示するタブの切り替え
                this.tabs = i
                await this.onTabSelected(i)
                if (this.aimodelUtil.predictions[i].data.length == 0) {
                    // 推論結果が0の時は最初に選んだ図面のモデルで推論を行う
                    await this.$store.dispatch('setSelectedAiModel', current_model)
                    this.aimodelUtil.aimodel = current_model
                    this.selected_model_id = current_model.id
                }
                await this.execute_prediction_whole()
            }
        },
        // 推論実行メイン
        async execute_prediction_main() {
            // 事前制御
            this.is_predicting = true   // 推論実行中フラグ
            this.cancel_button_disabled = true  // キャンセルボタンを有効
            this.setFocusContainer()    // フォーカスをコンテナに移す
            this.showProgress(true)     // プログレス表示
            this.showMenu = false       // クラスメニューを非表示
            this.is_exporting = false   // エクスポートオペレーションを中止
            this.is_area_deleting = false   // 範囲選択削除オペレーションを中止
            if (this.targetImage == null) {
                return
            }
            if (this.process_stop_flag) {
                return
            }
            // クラスペアを削除
            this.aimodelUtil.showPair(false)
            // 推論実行
            await this.aimodelUtil.predict(this.tabs, this.selectionRect, this.targetImage)
            // クラスペアの表示
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
            // 推論結果をDBに保存する
            await this.aimodelUtil.createPrediction(this.tabs, this.file_names[this.tabs])
            // 描画されているボックスの数からモデル変更可否を設定
            this.setBBoxState()

            // トランスフォーマー追加
            this.createTransformer()
            this.stage.container().style.cursor = this.drag_mode == this.DRAG_TYPE.NORMAL ? 'move': 'crosshair';
            this.reflectDraggable()

            // 事後制御
            this.is_predicting = false      // 推論処理を完了
            this.cancel_button_disabled = false // キャンセルボタンを無効
            this.showProgress(false)        // プログレスを非表示
            this.aimodelUtil.resetEditHistory(this.tabs)    // UNDO, REDO情報を初期化
            this.is_finish_selection = false
            this.setPredictionState(this.tabs)  // 推論完了フラグを設定
        },

        // 選択範囲をエクスポート
        execute_export() {
            this.setFocusContainer()
            this.showMenu = false
            this.is_predicting = false
            this.is_area_deleting = false
            if (this.targetImage == null) {
                return
            }

            this.$refs.snackView.showSuccess(this.$t('aimodel.please_select_export_area'))
            this.is_exporting = true
            this.stage.container().style.cursor = 'default'
            this.reflectDraggable(false)
            // 範囲選択オペレーションへ移行
        },
        // 図面全体をエクスポート
        async execute_export_whole() {
            this.setSelectStageAll()
            await this.excecute_export_main(1)
        },
        // 全てのタブの図面をエクスポート
        async execute_export_all() {
            // 事前制御
            this.is_exporting = true    // エクスポート開始
            this.setFocusContainer()    // フォーカスをコンテナに移す
            this.showMenu = false       // クラスメニューを非表示
            this.is_predicting = false  // 推論オペレーションを中止
            this.is_area_deleting = false   // 範囲選択オペレーションを中止
            this.stage.container().style.cursor = 'default'
            this.reflectDraggable(false)
            this.showProgress(true)

            this.setSelectStageAll()
            let sheets = {}
            for (let i=0;i < this.file_names.length; i++) {
                // 表示するタブの切り替え
                this.tabs = i
                await this.onTabSelected(i)
                await this.$store.dispatch('fetchAiModelClassPair', {model_id: this.selected_model_id})
                // 表示しているバウンディングボックスの数量を取得
                let items = await this.aimodelUtil.collectBBox(this.selectionRect, this.classpairs)
                if (0 < Object.keys(items).length) {
                    this.isExported[this.tabs] = true
                }
                // Excelのシート名は図面ファイル名にする
                let sheet_name = this.file_names[i]
                if (sheet_name in sheets) {
                    // 重複する名称は数字を付ける
                    sheet_name = sheet_name + `(${i+1})`
                }
                if (31 < [...sheet_name].length) {
                    // 31文字を超える場合はシート名を変更
                    sheet_name = `図面${i+1}`
                }
                sheets[sheet_name] = items
            }
            // 表示している図面の数量の合計を計算
            let total = {}
            for (let sheet in sheets) {
                for (let key in sheets[sheet]) {
                    let item = _.cloneDeep(sheets[sheet][key])
                    if (key in total) {
                        total[key].count = total[key].count + item.count
                    } else {
                        total[key] = item
                    }
                }
            }
            sheets["合計数量"] = total
            await this.aimodelUtil.exportExcel(sheets, this.export_file_name)

            this.stage.container().style.cursor = this.drag_mode == this.DRAG_TYPE.NORMAL ? 'move': 'crosshair';
            this.reflectDraggable()
            this.showProgress(false)
            this.is_finish_selection = false
            this.is_exporting = false   // エクスポートオペレーション終了
        },

        async excecute_export_main(type=0) {
            // 事前制御
            this.is_exporting = true    // エクスポート開始
            this.setFocusContainer()    // フォーカスをコンテナに移す
            this.showMenu = false       // クラスメニューを非表示
            this.is_predicting = false  // 推論オペレーションを中止
            this.is_area_deleting = false   // 範囲選択オペレーションを中止
            if (this.targetImage == null) {
                return
            }

            this.stage.container().style.cursor = 'default'
            this.reflectDraggable(false)
            this.showProgress(true)
            await this.$store.dispatch('fetchAiModelClassPair', {model_id: this.selected_model_id})
            let ret = false
            if (type == 0) {
                // CSV
                ret = this.aimodelUtil.exportCSV(this.selectionRect, this.classpairs)
            } else {
                // Excel
                let items = await this.aimodelUtil.collectBBox(this.selectionRect, this.classpairs)
                if (0 < Object.keys(items).length) {
                    let sheets = {}
                    let sheet_name = this.file_names[this.tabs]
                    if (31 < [...sheet_name].length) {
                        // 31文字を超える場合あhシート名を変更
                        sheet_name = `図面`
                    }
                    sheets[sheet_name] = items
                    await this.aimodelUtil.exportExcel(sheets, this.export_file_name)
                    ret = true
                }
            }
            if (ret == false){
                // エクスポートするデータがありません
                this.$refs.snackView.showError(this.$t('aimodel.no_export_data'))
            } else {
                this.isExported[this.tabs] = true
            }

            this.stage.container().style.cursor = this.drag_mode == this.DRAG_TYPE.NORMAL ? 'move': 'crosshair';
            this.reflectDraggable()
            this.showProgress(false)
            this.is_finish_selection = false
            this.is_exporting = false   // エクスポートオペレーション終了
        },

        process_stop() {
            this.process_stop_flag = true
        },

        /**
         * 表示している図面全体の選択矩形を設定する
         */
        setSelectStageAll() {
            if (this.selectionRect == null) {
                this.selectionRect = new Konva.Rect({
                    fill: 'rgba(0,0,255,0.5)',
                    visible: false,
                })
                this.layer.add(this.selectionRect)
            }
            // ステージ全体の矩形座標を設定
            this.selectionRect.setAttrs({
                x: 0,
                y: 0,
                width: this.targetImage.width,
                height: this.targetImage.height,
            })
        },

        // 拾い結果を画像に保存する
        async save_image() {
            if (this.targetImage == null) {
                return
            }

            this.is_image_saving = true

            await new Promise((resolve) =>{

                // 画像サイズにでStageのスケールを調整
                this.setStageScale()

                var dataURL = this.stage.toDataURL({ pixelRatio: 3 });
                var link = document.createElement('a');
                link.download = 'hiroi_result.png'
                link.href = dataURL
                document.body.appendChild(link)

                link.click();
                document.body.removeChild(link)
                //delete link
                resolve()
            })

            this.is_image_saving = false
        },

        /**
         * タブのすべての画像をPDFに保存する
         */
        async saveImageAll() {
            // 保存オペレーション開始
            this.is_image_saving = true
            this.showProgress(true)

            const jsPDF = require('jspdf');
            // pdfインスタンス
            let pdf = new jsPDF.jsPDF({
                orientation: "l",
                unit: "px",
                compress: true,
            })

            // 表示中の図面
            for (let i=0; i<this.file_names.length; i++) {
                // 表示を切り替える
                this.tabs = i
                await this.onTabSelected(i)
                if (this.targetImage == null) {
                   continue
                }
                // 画像サイズでStageのスケールを調整
                this.setStageScale()

                // ステージのサイズ
                let stageWidth = this.stage.attrs.width
                let stageHeight = this.stage.attrs.height
                let stageScale = this.stage.attrs.scaleX
                // 画像単体のサイズ
                let targetImageWidth = this.targetImage.width
                let targetImageHeight = this.targetImage.height
                // ステージ上の座標へ変換
                let targetImageWidthScale = targetImageWidth * stageScale
                let targetImageHeightScale = targetImageHeight * stageScale
                // ステージ上から画像部分を切り出すためのオフセット
                let offset_x = this.stage.attrs.x
                let offset_y = this.stage.attrs.y
                // ステージを画像化してPDFに追加
                await this.stage.toImage({
                    callback(img) {
                        // 画像のサイズでページを追加
                        pdf.addPage([targetImageWidthScale, targetImageHeightScale])
                        pdf.addImage(img, "image/jpeg", 0, 0, stageWidth, stageHeight)
                    },
                    mimeType: "image/jpeg",
                    pixelRatio: 7,
                    x: offset_x,
                    y: offset_y,
                    widht: stageWidth,
                    height: stageHeight,
                    quality: 1.0,
                })
            }
            // 自動で追加される最初のページを削除
            pdf.deletePage(1)
            pdf.save("results.pdf")
            // 保存オペレーション終了
            this.showProgress(false)
            this.is_image_saving = false
        },

        // アノテーションデータ生成
        async createAnnotations() {
            this.showProgress(true)

            // サーバーに推論結果を送信
            await this.aimodelUtil.createAnnotations(this.tabs, this.file_names[this.tabs])

            this.showProgress(false)

            this.$refs.snackView.showSuccess(this.$t('aimodel.finish_create_annotation'))

            // コンテナにフォーカス
            this.stage.container().focus({ preventScroll: true })
        },
        // トランスフォーマー追加
        createTransformer() {

            if (this.tr) {
                this.tr.destroy()
            }

            // トランスフォーマー生成
            this.tr = new Konva.Transformer({
                rotateEnabled: false,   // 回転無効
                nodes: [],              // node初期化
                keepRatio: false,       // 縦横比固定無効
                ignoreStroke: true,     // ストロークサイズ調整無効
            });

            this.layer.add(this.tr)
        },

        // クラス選択
        async onSelectClass(selected_class) {
            this.current_select_class = selected_class
            if (this.selected_bbox == null) return

            // UNDO登録
            // 新規作成
            var label = this.selected_bbox.getAttr('label')
            if (label == this.aimodelUtil.NO_CLASS_LABEL) {
                let box_width = this.selected_bbox.getAttr("width")
                let box_height = this.selected_bbox.getAttr("height")
                if (box_width == 0 || box_height == 0) {
                    // 右クリックからの直接描画
                    this.selected_bbox.setAttr("width", this.default_box_width)
                    this.selected_bbox.setAttr("height", this.default_box_height)
                }
                var bbox = await this.aimodelUtil.updateBbox(this.selected_bbox, selected_class.name, selected_class.color, 1.0)
                this.aimodelUtil.addUndo(this.tabs, { type:this.aimodelUtil.UNDO_CREATE, data:bbox })
                this.aimodelUtil.resetRedoObject(this.tabs)
            }
            // クラス変更
            else {
                this.aimodelUtil.addUndo(this.tabs, {
                    type:this.aimodelUtil.UNDO_UPDATE,
                    data:this.selected_bbox,
                    info:this.aimodelUtil.getBBoxInfo(this.selected_bbox)
                })
                this.aimodelUtil.resetRedoObject(this.tabs)
                await this.aimodelUtil.updateBbox(this.selected_bbox, selected_class.name, selected_class.color, 1.0)
            }

            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)

            // DB更新
            this.updateBBoxRestAPI()
            if (this.is_show_label == false) {
                this.aimodelUtil.showBboxLabel(this.selected_bbox, false)
            }
            this.resetTransformer(this.selected_bbox)
            this.selected_bbox = null
            this.showMenu = false
            this.search = ''
        },

        /**
         * REST APIを実行しバウンディングボックスの情報を更新する
         */
        async updateBBoxRestAPI() {
            // 推論モード
            if (this.aimodelUtil.isPredictionMode()) {
                await this.aimodelUtil.createPrediction(this.tabs, this.file_names[this.tabs])
            }
            // アノテーションデータ表示
            else {
                await this.aimodelUtil.createAnnotation(this.tabs, this.file_names[this.tabs])
            }
            // 描画されているボックスの数からモデル変更可否を設定
            this.setBBoxState()
        },

        // プログレス表示
        showProgress(show) {
            this.show_progress = show
        },

        /**
         * 推論結果の一括削除確認ダイアログ
         * 削除実行
         */
        async deleteAllInferenceResultsDialog() {
            this.is_area_deleting = true
            this.showAllInferenceResultsDeleteDialog = false
            // 既存の要素を削除
            if (this.selectionRect) {
                this.selectionRect.destroy()
                this.selectionRect = null
            }
            this.aimodelUtil.deleteBboxes(this.tabs, null)
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)

            // DB更新
            await this.updateBBoxRestAPI()
            this.setPredictionState(this.tabs)
            // コンテナにフォーカス
            this.stage.container().focus({ preventScroll: true })

            this.aimodelUtil.resetEditHistory(this.tabs)
            this.is_area_deleting = false

        },

        /**
         * 推論結果の一括削除確認ダイアログ
         * 閉じる（キャンセル）
         */
        closeAllInferenceResultsDialog() {
            this.showAllInferenceResultsDeleteDialog = false
        },

        executeAreaDelete() {
            // 他の処理フラグ
            this.showMenu = false
            this.is_predicting = false
            this.is_exporting = false

            if (this.targetImage == null) {
                return
            }
            this.$refs.snackView.showSuccess(this.$t('aimodel.please_select_delete_area'))
            this.is_area_deleting = true
            this.stage.container().style.cursor = 'default'
            this.reflectDraggable(false)
            // 範囲選択オペレーションへ移行
        },

        /**
         * 推論結果の範囲選択削除確認ダイアログ
         * 削除実行
         */
         async deleteAreaInferenceResultsDialog() {
            // 削除を実行
            this.aimodelUtil.deleteAreaBboxes(this.tab, this.selectionRect)
            this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
            // DB更新
            await this.updateBBoxRestAPI()
            this.setPredictionState(this.tabs)
            // 操作履歴のリセット
            this.aimodelUtil.resetEditHistory(this.tabs)
            // 後処理
            this.closeAreaInferenceResultsDialog()
        },

        /**
         * 推論結果の範囲選択削除確認ダイアログ
         * 閉じる（キャンセル）
         */
        closeAreaInferenceResultsDialog() {
            this.stage.container().style.cursor = this.drag_mode == this.DRAG_TYPE.NORMAL ? 'move': 'crosshair';
            this.reflectDraggable()
            setTimeout(() => {
                this.selectionRect.visible(false);
            })
            this.showProgress(false)
            // コンテナにフォーカス
            this.stage.container().focus({ preventScroll: true })

            this.is_finish_selection = false
            this.is_area_deleting = false
            this.showAreaInferenceResultsDeleteDialog = false
        },

        /**
         * バウンディングボックスにドラッグ可否を反映する
         */
        reflectDraggable(mode=null) {
            let draggable = mode != null ? mode : this.drag_mode == this.DRAG_TYPE.NORMAL
            this.stage.setAttr('draggable', draggable)
            //this.aimodelUtil.setBBoxDragable(draggable)
        },
        /**
         * メニュー位置の調整
         * @param {object} evt mouse pointer
         * @param {object} selected_bbox bbox to place menu
         */
        setMenu(evt, selected_bbox) {
            let setPos = this.calcMenuPosition(evt, selected_bbox)
            this.menu_x = setPos.x
            this.menu_y = setPos.y
        },
        /**
         * 選択されているバウンディングボックスから表示するメニューの座標を計算する
         * @param {object} evt mouse pointer
         * @param {object} selected_bbox bbox to place menu
         */
        calcMenuPosition(evt, selected_bbox) {
            // マウスポインタ―のcanvas上の座標
            let mousePos = this.stage.getPointerPosition()
            // 選択中のバウンディングボックス左上座標
            let boxPos = {
                x: selected_bbox.getAttr('x') * this.stage.scaleX() + this.stage.x(),
                y: selected_bbox.getAttr('y') * this.stage.scaleY() + this.stage.y(),
            }
            // ボックスの左上上とクリック位置の差
            var pointDiff = {
                x: mousePos.x - boxPos.x,
                y: mousePos.y - boxPos.y,
            }
            var menuPos = {
                x: evt.clientX + selected_bbox.width() * this.stage.scaleX() - pointDiff.x + 20,
                y: evt.clientY,
            }
            return menuPos
        },
        /**
         * サイドメニュー変更時にクラスメニューを非表示にする
         */
        hideClassMenu() {
            this.showMenu = false
        },

        /**
         * UNDO処理
         */
        undo() {
            if (this.isUndoRedoMenuEnabled(3)) {
                this.aimodelUtil.doUndo(this.tabs)
                this.aimodelUtil.showLabel(this.is_show_label)
                this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
                this.updateBBoxRestAPI()
            }
        },

        /**
         * REDO処理
         */
        redo() {
            if (this.isUndoRedoMenuEnabled(4)) {
                this.aimodelUtil.doRedo(this.tabs)
                this.aimodelUtil.showLabel(this.is_show_label)
                this.aimodelUtil.showPair(this.is_show_pair, this.classpairs)
                this.updateBBoxRestAPI()
            }
        },

        // 学習済み・未学習クラスを設定する
        initialClassData() {
            this.learned_classes = this.$Utils.selectClass(this.aimodel.classes, true)
            this.not_learned_classes = this.$Utils.selectClass(this.aimodel.classes, false)
        },

        // クラス表示の切り替え
        setClassData(tab) {
            if (tab == 0) {
                this.list_classes = this.learned_classes
            } else {
                this.list_classes = this.not_learned_classes
            }

            // 備考一覧を取得
            this.remarks_item = this.$Utils.getRemarks(this.list_classes)
            this.remarks_state = [0 < this.remarks_item[0].length, 0 < this.remarks_item[1].length]
            // 選択状態を初期化
            this.remarks = [[], []]

            setTimeout(() => {
                var selected_item = document.querySelector('.v-data-table__selected')
                if (selected_item) {
                    this.$vuetify.goTo(selected_item.offsetTop, { container: this.$refs.menu_card })
                }
            }, 100)
        },

        // メニュー表示時に選択クラスのタブをアクティブにする
        changeSelectBox(select_class) {
            if (select_class != null) {
                let classIndex = this.learned_classes.findIndex(c => {
                    return c.id === select_class.id
                })
                if ( 0 <= classIndex) {
                    this.class_tabs = 0
                } else {
                    this.class_tabs =1
                }
            }
        },

        // 認識・エクスポート状態の初期化
        initialOperationState(image_vol) {
            this.isPredicted = []
            this.isExported = []
            for (var i=0; i<image_vol; i++) {
                this.isPredicted[i] = false
                this.isExported[i] = false
            }
        },

        // コンテナにフォーカスを移す
        setFocusContainer() {
            if (this.selected_bbox) {
                this.resetTransformer(this.selected_bbox)
                this.selected_bbox = null
                this.selected_class = []
            }
            // コンテナにフォーカス
            this.stage.container().focus({ preventScroll: true })
        },

        // ファイル名入力ダイアログからのイベント
        enterFileName(result, file_name) {
            this.showInputFileNameDialog = false
            this.export_file_name = file_name
            if (result) {
                // 了解ボタン押下時にエクスポート処理を実行
                switch (this.export_type) {
                case 0:
                    // 現在の図面全体をエクスポート
                    this.execute_export_whole()
                    break
                case 1:
                    // 現在の図面を範囲選択してエクスポート
                    this.execute_export()
                    break
                case 2:
                    // 開いている図面全てを合算してエクスポート
                    this.execute_export_all()
                    break
                }
            }
        },

        /**
         * 推論情報の複製
         */
        duplicatePrediction() {
            // 新規登録用にデータを複製
            let save_data = _.cloneDeep(this.predictions[this.tabs])
            save_data.prediction = this.aimodelUtil.predictions[this.tabs].data
            // 複製元の画像を取得
            let image = new Image()
            image.crossOrigin = 'anonymous'
            image.src = save_data.image
            image.onload = async () => {
                // POST用にデータを変換
                let aimodelUtil = new AIModelUtil(save_data.aimodel, save_data.building, null, null)
                save_data.image = aimodelUtil.imageToBlob(image, 'image/png')
                save_data.prediction = JSON.stringify(save_data.prediction)
                let res = await this.$store.dispatch('createPrediction', save_data)
                let addData = res.data
                // 複製した情報を設定
                let addIndex = this.tabs + 1
                this.predictions.splice(addIndex, 0, addData)
                this.images.splice(addIndex, 0, addData.image)
                this.file_names.splice(addIndex, 0, addData.file_name)
                this.aimodelUtil.predictions.splice(this.tabs+1, 0, {id: addData.id, data: addData.prediction})
                if (0 < addData.prediction.length) {
                    this.isPredicted.splice(addIndex, 0, true)
                } else {
                    this.isPredicted.splice(addIndex, 0, false)
                }
            }
        },

        /**
         * 推論状態の設定
         * @param {Number} tab tab index
         */
        setPredictionState(tab=-1) {
            let predictions = this.aimodelUtil.predictions
            if (-1 < tab && tab < predictions.length) {
                if (predictions[tab].data.length != 0) {
                    this.isPredicted[tab] = true
                } else {
                    this.isPredicted[tab] = false
                }
            } else {
                for (let i=0; i<predictions.length; i++) {
                    if (predictions[i].data.length != 0) {
                        this.isPredicted[i] = true
                    } else {
                        this.isPredicted[tab] = false
                    }
                }
            }
        },
    }
}

</script>

<style scoped lnag="sass">
#container {
    background-color: #cccccc;
}

.predicted {
    background: linear-gradient(var(--separate-tab-deg),
                                var(--predicted-color) 0% 15%,
                                var(--blank-color) 15% 100%);
}

.exported {
    background: linear-gradient(var(--separate-tab-deg),
                                var(--exported-color) 0% 15%,
                                var(--blank-color) 15% 100%);
}

.predicted.exported {
    background: linear-gradient(var(--separate-tab-deg),
                                var(--predicted-color) 0% 15%,
                                var(--exported-color) 15% 30%,
                                var(--blank-color) 30% 100%);
}

.building-name {
    font-size: 1.5rem;
    font-weight: 150;
}

.v-card__title {
    display: flow;
}

.footer-select-menu :deep(.v-input) {
    padding: 0px 10px;
    margin: 0px;
}

.footer-select-menu :deep(.mdi-crop-free) {
    color: var(--footer-execute-icon-color);
}

.footer-select-menu :deep(.mdi-file-excel) {
    color: var(--footer-execute-icon-color);
}

.footer-select-menu :deep(.mdi-play) {
    color: var(--footer-execute-icon-color);
    border: thin solid var(--footer-execute-icon-color);
}

</style>
