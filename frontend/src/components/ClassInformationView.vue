<template>
    <v-dialog :value="is_show" persistent max-width="600">
        <v-card height="600" :disabled="is_saving">
            <v-card-title>
                {{ $t('class.settings') }}
            </v-card-title>
            <v-divider></v-divider>
            <!-- タブアイテム tab items-->
            <v-tabs v-model="tabs">
                <v-tab key="0">{{ $t('class.tab_baseinfo') }}</v-tab>
                <v-tab key="1">{{ $t('class.tab_classpair') }}</v-tab>
                <v-tab key="2">{{ $t('class.tab_ocr') }}</v-tab>
            </v-tabs>

            <v-tabs-items v-model="tabs">
                <!-- 基本情報 Base info-->
                <v-tab-item key="0" transition="false">
                    <v-container class="pa-5">
                        <div class="d-flex">
                            <!-- 名前 -->
                            <v-text-field
                                :rules="[rules.required_class_name, rules.same_name_not_available]"
                                :label="$t('class.name')"
                                :placeholder="$t('class.name')"
                                outlined
                                v-model="aimodel_class.name"
                                :maxlength="max_length.name"
                                >
                                <template v-slot:label>
                                    <FieldRequireChipView>{{ $t('class.name') }}</FieldRequireChipView>
                                </template>
                                </v-text-field>
                            <v-spacer></v-spacer>
                            <!-- タイトル -->
                            <v-text-field
                                :label="$t('class.common_name')"
                                :placeholder="$t('class.common_name')"
                                outlined
                                v-model="aimodel_class.common_name"
                                :maxlength="max_length.common_name"
                                ></v-text-field>
                        </div>

                        <div class="d-flex">
                            <!-- 備考1 remarks1 -->
                            <v-text-field
                                :label="$t('class.remarks1')"
                                :placeholder="$t('class.remarks1')"
                                outlined
                                v-model="aimodel_class.remarks1"
                                :maxlength="max_length.remarks1"
                                ></v-text-field>
                                <v-spacer></v-spacer>
                            <!-- 備考2 remarks2 -->
                            <v-text-field
                                :label="$t('class.remarks2')"
                                :placeholder="$t('class.remarks2')"
                                outlined
                                v-model="aimodel_class.remarks2"
                                :maxlength="max_length.remarks2"
                                ></v-text-field>
                        </div>

                        <div class="d-flex">
                            <!-- 色 color -->
                            <v-color-picker
                                hide-canvas
                                hide-inputs
                                hide-sliders
                                mode="hexa"
                                show-swatches
                                swatches-max-height="100"
                                v-model="aimodel_class.color"
                            ></v-color-picker>
                            <v-spacer></v-spacer>
                            <!-- サムネイル thumbnail-->
                            <v-file-input
                                v-model="aimodel_class.thumbnail"
                                ></v-file-input>
                        </div>

                        <div class="d-flex">
                            <!-- 学習済みクラス -->
                            <v-switch
                                inset
                                :label="$t('class.learned_class')"
                                v-model="aimodel_class.learned_class"
                                ></v-switch>
                        </div>

                    </v-container>
                </v-tab-item>

                <!-- クラスペア class pair-->
                <v-tab-item key="1" transition="false">
                    <v-container class="pa-5">

                        <!-- 新規作成ボタン -->
                        <v-btn
                            color="primary"
                            class="mb-2"
                            @click="onClickCreateClassPair"
                            >
                            <v-icon>
                                mdi-new-box
                            </v-icon>
                            {{ $t('common.create') }}
                        </v-btn>

                        <!-- クラスペア一覧 -->
                        <v-data-table
                            ref="tableClassPair"
                            :headers="headers"
                            item-key="id"
                            single-select
                            hide-default-footer
                            :items="classpairs"
                            @click:row="onSelectClassPair"
                            class="overflow-y-auto"
                            style="max-height: 320px; cursor: pointer"
                            :items-per-page="-1"
                            >

                            <!-- アクション action -->
                            <template v-slot:[`item.action`]="{ item }">
                                <v-btn
                                    icon
                                    @click.stop="deleteModelClassPair(item)">
                                    <v-icon color="error">
                                        mdi-delete-outline
                                    </v-icon>
                                </v-btn>
                            </template>

                        </v-data-table>
                    </v-container>
                </v-tab-item>

                <!-- OCR OCR info-->
                <v-tab-item key="2" transition="false">
                    <v-container class="pa-5">
                        <div class="d-flex">
                            <!-- OCR実行 -->
                                <v-switch
                                inset
                                :label="$t('ocr.run')"
                                v-model="aimodel_class.ocr_run"
                                ></v-switch>
                            <v-spacer></v-spacer>
                            <!-- OCR実行前 回転 -->
                            <v-text-field v-show="aimodel_class.ocr_run"
                                :label="$t('ocr.pre_rotate')"
                                :placeholder="$t('ocr.pre_rotate')"
                                outlined
                                v-model="aimodel_class.ocr_pre_rotate"
                                type="number"
                                :rules="[rules.required_ocr_pre_rotate]"
                                >
                                <template v-slot:label>
                                    <FieldRequireChipView>{{ $t('ocr.pre_rotate') }}</FieldRequireChipView>
                                </template>
                            </v-text-field>
                        </div>
                    </v-container>
                </v-tab-item>

            </v-tabs-items>

            <v-divider></v-divider>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn
                    :disabled="!is_save_available()"
                    :loading="is_loading"
                    color="primary"
                    @click="saveInfo()">
                    {{ $t('common.save') }}
                </v-btn>
                <v-btn
                    @click="closeInfo()">
                    {{ $t('common.close') }}
                </v-btn>
            </v-card-actions>
        </v-card>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

        <!-- class pair delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteModelPairClassMessage.title"
            :message="deleteModelPairClassMessage.message"
            :isOpen="showDeleteModelPairClassDialog"
            @deleteItem="deleteModelPairClassDialog"
            @closeDelete="closeDeleteModelPairClassDialog"
        >
        </DeleteVerifyDialogView>

        <!-- クラスペア新規作成・編集画面 -->
        <ClassPairInformationDialogView
            ref="classPairInformationDialogView"
            @onSuccessUpdateAiModelClassPair = "onSuccessUpdateAiModelClassPair"
            ></ClassPairInformationDialogView>
    </v-dialog>

</template>

<script>
import { mapState } from 'vuex'
import _ from 'lodash'
import { dateTimeString } from '../helper/datetime'
import DeleteVerifyDialogView from './DeleteVerifyDialogView'
import ClassPairInformationDialogView from './ClassPairInformationView'
import SnackView from './SnackView'

export default {
    components: {
        DeleteVerifyDialogView,
        ClassPairInformationDialogView,
        SnackView,
    },
    computed: {
        ...mapState({
            aimodel: state => state.aimodel.selected_aimodel,
        })
    },
    data() {
        return {
            is_show: false,
            is_loading: false,
            is_saving: false,
            org_aimodel_class_name: '',
            aimodel_class_id: '',
            aimodel_class: {
                id: "",
                ai_model: "",
                name: "",
                common_name: "",
                thumbnail : "",
                color: "",
                remarks1: "",
                remarks2: "",
                ai_model_name: "",
                ocr_run: false,
                ocr_pre_rotate: 0,
                learned_class: true
            },
            max_length: {
                name: 64,
                common_name: 64,
                remarks1: 64,
                remarks2: 64,
            },
            tabs: 0,

            classpairs: [],
            delete_class_pair: {}, // 削除処理をテンポラリー
            deleted_class_pairs: [],
            created_class_paris: [],

            rules: {
                required_class_name: value => !!value || this.$t('class.error.enter_name'),
                same_name_not_available: value => {
                    return !this.existSameClassName(value) || this.$t('class.error.not_same_name')
                },
                required_ocr_pre_rotate: value => {
                    if (this.aimodel_class.ocr_run) {
                        return value !== "" || this.$t('class.error.enter_ocr_pre_rotate')
                    } else {
                        return true || ""
                    }
                },
            },

            headers: [
                {
                    text: this.$t('class.name'),
                    sortable: false,
                    value: 'set_class_name'
                },
                {
                    text: this.$t('class.min_distance'),
                    sortable: false,
                    value: 'thresh_min'
                },
                {
                    text: this.$t('class.max_distance'),
                    sortable: false,
                    value: 'thresh_max'
                },
                {
                    text: this.$t('class.remarks'),
                    sortable: false,
                    value: 'remarks'
                },
                {
                    sortable: false,
                    align: 'end',
                    value: 'action'
                },
            ],

            // 単一削除
            showDeleteModelPairClassDialog: false,
            deleteModelPairClassMessage: {title: this.$t('class.pair_delete_dialog.title'), message: this.$t('class.pair_delete_dialog.message'),},

        }
    },
    watch: {
        'aimodel_class.ocr_run': function(value) {
            if(value && this.aimodel_class.ocr_pre_rotate === "") {
                this.aimodel_class.ocr_pre_rotate = 0
            }
        },
    },
    methods: {
        /**
         * 保存ボタンの押下が可能化
         */
         is_save_available() {
            // 更新時
            if (this.aimodel_class.name.length == 0 || this.existSameClassName(this.aimodel_class.name)) {
                return false
            }
            if (this.aimodel_class.ocr_run && this.aimodel_class.ocr_pre_rotate === "") {
                return false
            }
            return true
        },
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        init_model_class() {
            this.classpairs = []
            this.aimodel_class_id = ''
            this.aimodel_class = {
                id: "",
                ai_model: "",
                name: "",
                common_name: "",
                thumbnail : null,
                color: "",
                remarks1: "",
                remarks2: "",
                ai_model_name: "",
                ocr_run: false,
                ocr_pre_rotate: 0,
                learned_class: true
            }
        },
        showDialog(show) {
            this.tabs = 0
            this.aimodel_class.ai_model = this.aimodel.id
            this.aimodel_class.ai_model_name = this.aimodel.name
            this.is_show = show
        },
        // 編集用AIモデルクラス情報設定
        setEditAiModelClass(aimodel_class) {

            this.classpairs = []
            this.delete_class_pair = {} // 削除処理をテンポラリー
            this.deleted_class_pairs = []
            this.created_class_paris = []

            this.tabs = 0
            this.aimodel_class_id  = aimodel_class.id
            this.org_aimodel_class_name = aimodel_class.name
            this.aimodel_class = _.cloneDeep(aimodel_class)

            this.aimodel_class.thumbnail = null

            // 編集用のクラスペアをコピー
            if (this.$store.state.aimodel.classpairs.results.length) {
                this.classpairs = this.$store.state.aimodel.classpairs.results.filter(classpair => classpair.main_class == this.aimodel_class_id)
            }

            // 編集時はidを削除
            //delete this.aimodel_class.id
        },
        // OKボタン押下
        // click OK button
        async saveInfo() {
            // send save event to parent
            this.is_loading = true
            this.is_saving = true
            this.aimodel_class.ocr_pre_rotate %= 360
            // 更新
            // Update
            if (this.aimodel_class_id) {

                try {
                    let res = null

                    // id削除
                    //delete this.aimodel_class.id

                    // 画像未選択の場合、dataから削除
                    if (this.aimodel_class.thumbnail == null) {
                        delete this.aimodel_class.thumbnail
                    }

                    // AIモデルクラス更新
                    res = await this.$store.dispatch('updateAiModelClass', { class_id: this.aimodel_class_id, data:this.aimodel_class })

                    // AIクラスペア削除
                    res = await this.deleteExistClassPairs()

                    // AIクラスペアの登録・更新
                    res = await this.createUpdateModelClassPairs(this.aimodel_class_id)

                    // 選択されたAIモデル情報stateを更新する
                    res = await this.$store.dispatch('reloadSelectedAiModel', this.aimodel.id)

                    this.$emit("onSuccessUpdateAiModelClass", res)
                    this.is_show = false
                    console.log(res);

                } catch (err) {
                    this.$emit("onFailedUpdateAiModelClass", err)
                    console.log(err);
                } finally {
                    this.is_loading = false
                    this.is_saving = false
                }
            }
            // 新規登録
            // Create
            else {
                try {
                    let res = null

                    // AIモデルクラス作成
                    res = await this.$store.dispatch('createAiModelClass', this.aimodel_class)
                    const created_ai_model_class_id = res.data.id

                    // AIクラスペアの登録・更新
                    res = await this.createUpdateModelClassPairs(created_ai_model_class_id)

                    // 選択されたAIモデル情報stateを更新する
                    res = await this.$store.dispatch('reloadSelectedAiModel', this.aimodel.id)

                    this.$emit("onSuccessCreateAiModelClass", res)
                    this.is_show = false
                    console.log(res);
                } catch (err) {
                    this.$emit("onFailedCreateAiModelClass", err)
                    console.log(err);
                } finally {
                    this.is_loading = false
                    this.is_saving = false
                }
            }
        },
        /**
         * 同じクラス名が存在する
         * @param {String} name クラス名
         */
        existSameClassName(name) {
            // 更新時
            // 同一名称でもOK
            if (this.aimodel_class_id) {
                if (name == this.org_aimodel_class_name) {
                    return false
                }
            }

            var cls = this.aimodel.classes.find(cls => cls.name == name)
            return (typeof cls !== "undefined")

        },
        // クラスペアの登録
        async createUpdateModelClassPairs(class_id) {

            for (let index in this.classpairs) {

                var class_pair = this.classpairs[index]

                // クラスペアの新規作成
                if (class_pair.id == null) {

                    const data = {
                        main_class: class_id,
                        set_class: class_pair.set_class,
                        remarks: class_pair.remarks,
                        thresh_min: class_pair.thresh_min,
                        thresh_max: class_pair.thresh_max,
                    }
                    try {
                        const res = await this.$store.dispatch('createAiModelClassPair', data)
                        console.log(res)
                    } catch (err) {
                        console.log(err)
                    }
                }
                // クラスペアの更新
                else {

                    const data = {
                        class_pair_id: class_pair.id,
                        data: {
                            main_class: class_id,
                            set_class: class_pair.set_class,
                            remarks: class_pair.remarks,
                            thresh_min: class_pair.thresh_min,
                            thresh_max: class_pair.thresh_max,
                        }
                    }
                    try {
                        const res = await this.$store.dispatch('updateAiModelClassPair', data)
                        console.log(res)
                    } catch (err) {
                        console.log(err)
                    }
                }
            }
        },
        // 既存のクラスペアを削除
        async deleteExistClassPairs() {

            // 削除されたクラスペアを削除
            for (let index in this.deleted_class_pairs) {
                try {
                    const res = await this.$store.dispatch('deleteAiModelClassPair', this.deleted_class_pairs[index].id)
                    console.log(res)
                } catch (err) {
                    console.log(err)
                }
            }
        },
        // 閉じるボタン押下
        // click cancel button
        closeInfo() {
            // send close event to parent
            this.is_show = false
        },
        // クラスペア削除
        deleteModelClassPair(class_pair) {
            this.delete_class_pair = class_pair
            this.showDeleteModelPairClassDialog = true
        },
        // モデルペア削除ダイアログ
        // 削除ボタン押下
        deleteModelPairClassDialog() {
            var deleted_model_class_index = this.classpairs.indexOf(this.delete_class_pair)
            if (deleted_model_class_index < 0) {
                this.showDeleteModelPairClassDialog = false
                return
            }

            // テンポラリ削除クラスペア一覧に追加
            if (this.delete_class_pair.id) {
                this.deleted_class_pairs.push(this.delete_class_pair)
            }
            // ファイル一覧から削除
            this.classpairs.splice(deleted_model_class_index, 1)

            this.showDeleteModelPairClassDialog = false
        },
        // モデルペア削除ダイアログ
        // 閉じるボタン押下
        closeDeleteModelPairClassDialog() {
            this.showDeleteModelPairClassDialog = false
        },
        // クラスペアデータ選択
        onSelectClassPair(class_pair) {
            this.$refs.classPairInformationDialogView.setEditAiModelClassPair(class_pair)
            this.$refs.classPairInformationDialogView.showDialog(true)
        },
        // クラスペア新規作成ボタン押下
        onClickCreateClassPair() {
            this.$refs.classPairInformationDialogView.init()
            this.$refs.classPairInformationDialogView.showDialog(true)
        },
        // クラスペア了解ボタン押下
        onSuccessUpdateAiModelClassPair(data) {
            // セットになるクラスとマインクラスが同一の場合はエラー
            if (data.set_class == this.aimodel_class_id) {
                this.$refs.snackView.showError(this.$t('class.error.same_class_cannnot_be_set'))
            }
            // 新規
            else if (data.id == null) {
                const index = this.classpairs.findIndex(item => item.set_class == data.set_class)
                // 既に同一のクラスがある場合
                if (index >= 0) {
                    // 既存レコードはエラー
                    if (this.classpairs[index].id != null) {
                        this.$refs.snackView.showError(this.$t('class.error.same_class_exist'))
                    }
                    // 新規追加であれば更新
                    else {
                        this.classpairs[index] = data
                    }
                } else {
                    this.classpairs.push(data)
                }
            }
            // 既存情報の更新
            else {
                const index = this.classpairs.findIndex(item => item.id == data.id)
                if (index >= 0) {
                    this.classpairs[index] = data
                }
            }

            // テーブル表示更新
            this.classpairs = _.cloneDeep(this.classpairs).sort((a, b) => a.set_class_name.localeCompare(b.set_class_name))
        },
    }

}
</script>

<style scoped lnag="sass">

/* fix modal height */
.v-window {
    height: calc(100% - 180px);
}

</style>
