<template>
    <v-dialog :value="is_show" persistent max-width="600">
        <v-card height="600" :disabled="is_saving">
            <v-card-title>
                {{ $t('aimodel.settings') }}
            </v-card-title>
            <v-divider></v-divider>
            <!-- タブアイテム tab items-->
            <v-tabs v-model="tabs">
                <v-tab key="0">{{ $t('aimodel.tab_baseinfo') }}</v-tab>
                <v-tab key="1">{{ $t('aimodel.tab_modelfile') }}</v-tab>
                <v-tab key="2">{{ $t('aimodel.tab_other') }}</v-tab>
                <v-tab v-if="is_roboflow" key="3" style="text-transform: none">{{ $t('roboflow.service_name') }}</v-tab>
            </v-tabs>

                <v-tabs-items v-model="tabs">
                    <!-- 基本情報 Base info-->
                    <v-tab-item key="0" transition="false">
                        <v-container class="pa-5">
                            <v-text-field
                                :label="$t('aimodel.ai_model_name')"
                                :placeholder="$t('aimodel.ai_model_name')"
                                :rules="[rules.required_ai_model_name]"
                                outlined
                                v-model="aimodel.name"
                                :maxlength="max_length.name"
                                >
                                <template v-slot:label>
                                    <FieldRequireChipView>{{ $t('aimodel.ai_model_name') }}</FieldRequireChipView>
                                </template>
                                </v-text-field>
                            <v-textarea
                                outlined
                                :label="$t('common.overview')"
                                :placeholder="$t('common.overview')"
                                v-model="aimodel.overview"
                                :maxlength="max_length.overview"
                                ></v-textarea>
                        </v-container>
                    </v-tab-item>

                    <!-- AIモデルファイル AI model files-->
                    <v-tab-item key="1" transition="false">
                        <v-container class="pa-5">
                            <v-row no-gutters>
                                <v-col cols="8">
                                    <!-- ファイル -->
                                    <v-file-input
                                        multiple
                                        chips
                                        v-model="new_model_files"
                                        ></v-file-input>
                                </v-col>
                                <v-spacer></v-spacer>
                                <v-col cols="2">
                                    <v-btn
                                        color="error"
                                        @click="deleteAllModelFile">
                                        {{ $t('common.bulk_delete') }}
                                    </v-btn>
                                </v-col>
                            </v-row>
                            <!-- ファイル一覧 -->
                            <v-data-table
                                :headers="headers"
                                item-key="id"
                                show-select
                                single-select
                                hide-default-footer
                                :items="model_files"
                                v-model="selected_model_files"
                                class="overflow-y-auto"
                                style="max-height: 320px;"
                                :items-per-page=-1
                                >

                                <!-- 作成日 created_at -->
                                <template v-slot:[`item.created_at`]="{ item }">
                                    {{ dateTimeString(item.created_at) }}
                                </template>

                                <!-- アクション action -->
                                <template v-slot:[`item.action`]="{ item }">
                                    <v-btn
                                        icon
                                        v-show="!is_active_model_file(item)"
                                        @click="deleteModelFile(item)">
                                        <v-icon color="error">
                                            mdi-delete-outline
                                        </v-icon>
                                    </v-btn>
                                </template>

                            </v-data-table>
                        </v-container>
                    </v-tab-item>

                    <!-- その他 other -->
                    <v-tab-item key="2" transition="false">
                        <v-container class="pa-5">

                            <v-switch
                                inset
                                :label="$t('aimodel.tiling')"
                                v-model="aimodel.image_tiling"
                            ></v-switch>
                            <div class="d-flex">
                                <v-text-field v-if="aimodel.image_tiling"
                                    :label="$t('aimodel.tiling_width')"
                                    :placeholder="$t('aimodel.tiling_width')"
                                    outlined
                                    type="number"
                                    :min="tiling_min"
                                    v-model="aimodel.tile_width"
                                    :rules="[rules.required_tiling_width, rules.tiling_min_value]"
                                    >
                                    <template v-slot:label>
                                        <FieldRequireChipView>{{ $t('aimodel.tiling_width') }}</FieldRequireChipView>
                                    </template>
                                    </v-text-field>
                                <v-spacer></v-spacer>
                                <v-text-field v-if="aimodel.image_tiling"
                                    :label="$t('aimodel.tiling_height')"
                                    :placeholder="$t('aimodel.tiling_height')"
                                    outlined
                                    type="number"
                                    :min="tiling_min"
                                    v-model="aimodel.tile_height"
                                    :rules="[rules.required_tiling_height, rules.tiling_min_value]"
                                    >
                                    <template v-slot:label>
                                        <FieldRequireChipView>{{ $t('aimodel.tiling_height') }}</FieldRequireChipView>
                                    </template>
                                    </v-text-field>
                            </div>
                            <div class="d-flex">
                                <v-text-field v-if="aimodel.image_tiling"
                                    class="cols-6"
                                    :label="$t('aimodel.tiling_overlap_ration')"
                                    :placeholder="$t('aimodel.tiling_overlap_ration')"
                                    outlined
                                    type="number"
                                    min="0"
                                    max="1"
                                    step="0.01"
                                    v-model="aimodel.tile_overlap_ratio"
                                    :rules="[rules.required_tiling_overlap]"
                                    >
                                    <template v-slot:label>
                                        <FieldRequireChipView>{{ $t('aimodel.tiling_overlap_ration') }}</FieldRequireChipView>
                                    </template>
                                    </v-text-field>
                            </div>
                            <v-divider class="mb-3" v-if="aimodel.image_tiling"></v-divider>
                            <div class="d-flex">
                                <!-- OCR実行 -->
                                <v-switch
                                    inset
                                    :label="$t('ocr.run')"
                                    v-model="aimodel.ocr_run"
                                    ></v-switch>
                                <v-spacer></v-spacer>
                                <v-select v-if="aimodel.ocr_run"
                                    :items="ocr_languages"
                                    item-value="id"
                                    item-text="text"
                                    :label="$t('ocr.language')"
                                    outlined
                                    v-model="aimodel.ocr_language"
                                >
                                <template v-slot:label>
                                        <FieldRequireChipView>{{ $t('ocr.run') }}</FieldRequireChipView>
                                </template>
                            </v-select>
                            </div>
                        </v-container>
                    </v-tab-item>

                    <!-- Roboflow -->
                    <v-tab-item key="3" transition="false">
                        <v-container class="pa-5">
                            <div class="d-flex">
                                <v-text-field
                                    :label="$t('roboflow.workspace_name')"
                                    :placeholder="$t('roboflow.workspace_name')"
                                    outlined
                                    v-model="aimodel.rf_workspace_name"
                                    :error="rf_workspace_name_error"
                                    :error-messages="rf_workspace_name_error_message"
                                    @input="checkRoboflowInfo()"
                                    :maxlength="max_length.rf_workspace_name"
                                    >
                                </v-text-field>
                            </div>
                            <div class="d-flex">
                                <v-text-field
                                    :label="$t('roboflow.project_name')"
                                    :placeholder="$t('roboflow.project_name')"
                                    outlined
                                    v-model="aimodel.rf_project_name"
                                    :error="rf_project_name_error"
                                    :error-messages="rf_project_name_error_message"
                                    @input="checkRoboflowInfo()"
                                    :maxlength="max_length.rf_project_name"
                                    >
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

        <!-- model file delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteModelFileMessage.title"
            :message="deleteModelFileMessage.message"
            :isOpen="showDeleteModelFileDialog"
            @deleteItem="deleteModelFileDialog"
            @closeDelete="closeDeleteModelFileDialog"
        >
        </DeleteVerifyDialogView>

        <!-- model file delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteAllModelFileMessage.title"
            :message="deleteAllModelFileMessage.message"
            :isOpen="showAllDeleteModelFileDialog"
            @deleteItem="deleteAllModelFileDialog"
            @closeDelete="closeAllDeleteModelFileDialog"
        >
        </DeleteVerifyDialogView>
    </v-dialog>

</template>

<script>
import { mapState } from 'vuex'
import { dateTimeString } from '../helper/datetime'
import _ from 'lodash'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'

export default {
    components: {
        DeleteVerifyDialogView,
    },
    computed: {
        ...mapState({
            loggedInUser: state => state.account.loggedInUser,
            userContract: state => state.account.contracts.results,
        })
    },
    created: async function() {
        try {
                const res = await this.$store.dispatch('fetchContracts');
                if(this.userContract.length == 1) {
                    if(this.userContract[0].rf_api_key != '') {
                        this.is_roboflow = true
                    }
                }
                else {
                    if(this.loggedInUser.is_superuser) {
                        this.is_roboflow = true
                    }
                }
                console.log(res);
            } catch(err) {
                console.log(err);
        }
    },
    data() {
        return {
            is_show: false,
            is_loading: false,
            aimodel_id: '',
            aimodel: {
                name: "",
                overview: "",
                image_tiling: false,
                tile_width: 416,
                tile_height: 416,
                tile_overlap_ratio: 0.15,
                rf_workspace_name: "",
                rf_project_name: "",
                ocr_run: false,
                ocr_language: "jpn+eng"
            },
            max_length: {
                name: 64,
                overview: 1024,
                rf_workspace_name: 64,
                rf_project_name: 64,
            },
            tabs: null,
            new_model_files: [],

            model_files: [],
            selected_model_files: [],
            delete_file: {}, // 削除処理をテンポラリー
            deleted_model_files: [],

            rules: {
                required_ai_model_name: value => !!value || this.$t('aimodel.error.enter_ai_model_name'),
                required_tiling_width: value => {
                    if (this.aimodel.image_tiling) {
                        return value !== "" || this.$t('aimodel.error.enter_tiling_width')
                    } else {
                        return true || ""
                    }
                },
                required_tiling_height: value => {
                    if (this.aimodel.image_tiling) {
                        return value !== "" || this.$t('aimodel.error.enter_tiling_height')
                    } else {
                        return true || ""
                    }
                },
                required_tiling_overlap: value => {
                    if (this.aimodel.image_tiling) {
                        return value !== "" || this.$t('aimodel.error.enter_tiling_overlap')
                    } else {
                        return true || ""
                    }
                },
                tiling_min_value: value => this.tiling_min <= value || this.tiling_min + this.$t('aimodel.error.tiling_min_value')
            },

            headers: [
                {
                    text: this.$t('common.file_name'),
                    value: 'file_name'
                },
                {
                    text: this.$t('common.created_at'),
                    value: 'created_at'
                },
                {
                    text: this.$t('common.created_by'),
                    value: 'created_by_name'
                },
                {
                    sortable: false,
                    align: 'end',
                    value: 'action'
                },
            ],

            ocr_languages: [
                { id: 'jpn', text: this.$t('ocr.jpn') },
                { id: 'eng', text: this.$t('ocr.eng') },
                { id: 'jpn+eng', text: this.$t('ocr.jpn_eng') },
            ],

            // 単一削除
            showDeleteModelFileDialog: false,
            deleteModelFileMessage: {title: this.$t('model_file.delete_dialog.title'), message: this.$t('model_file.delete_dialog.message'),},
            // 一括削除
            showAllDeleteModelFileDialog: false,
            deleteAllModelFileMessage: {title: this.$t('model_file.delete_all_dialog.title'), message: this.$t('model_file.delete_all_dialog.message'),},

            is_roboflow: false,
            is_saving: false,

            rf_workspace_name_error: false,
            rf_workspace_name_error_message: "",
            rf_project_name_error: false,
            rf_project_name_error_message: "",

            tiling_min: 10,
        }
    },
    watch: {
        selected_model_files: function() {
            console.log(this.selected_model_files)
        },
        'aimodel.image_tiling': function(val) {
            if (!val) {
                if (this.aimodel.tile_width == "" || this.aimodel.tile_width < 0) {
                    this.aimodel.tile_width = this.tiling_min
                }
                if (this.aimodel.tile_height == "" || this.aimodel.tile_height < 0) {
                    this.aimodel.tile_height = this.tiling_min
                }
                if (this.aimodel.tile_overlap_ratio == "" || this.aimodel.tile_overlap_ratio < 0) {
                    this.aimodel.tile_overlap_ratio = 0
                }
            }
        },
    },
    methods: {
        /**
         * 保存ボタンの押下が可能化
         */
        is_save_available() {
            if (this.aimodel.name.length == 0) {
                return false
            }
            if ((this.aimodel.rf_workspace_name == "" && this.aimodel.rf_project_name != "") ||
                (this.aimodel.rf_workspace_name != "" && this.aimodel.rf_project_name == "")) {
                    return false
            }
            if (this.aimodel.image_tiling) {
                if (this.aimodel.tile_width === "" || this.aimodel.tile_height === "" || this.aimodel.tile_overlap_ratio === "") {
                    return false
                }
                if (this.aimodel.tile_width < this.tiling_min || this.aimodel.tile_height < this.tiling_min) {
                    return false
                }
            }
            return true
        },
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        init_ai_model() {
            this.aimodel_id = ''
            this.aimodel = {
                contract: "",
                name: "",
                overview: "",
                image_tiling: false,
                tile_width: 416,
                tile_height: 416,
                tile_overlap_ratio: 0.15,
                rf_workspace_name: "",
                rf_project_name: "",
                ocr_run: false,
                ocr_language: "jpn+eng"
            }
            this.model_files = []
        },
        showDialog(show) {
            this.tabs = 0
            this.is_show = show
        },
        // 編集用AIモデル情報設定
        setEditAiModel(aimodel) {
            this.aimodel_id = aimodel.id
            this.aimodel = _.cloneDeep(aimodel)
            // 編集用のモデルファイル一覧をコピー
            this.model_files = _.cloneDeep(aimodel.model_files)
            this.selected_model_files = this.model_files.filter(model_file => model_file.is_active == true)
            delete this.aimodel.id
        },
        // アクティブなモデルファイルかチェック
        is_active_model_file(model_file) {
            let index = this.selected_model_files.indexOf(model_file)
            return index >= 0 ? true : false
        },
        // OKボタン押下
        // click OK button
        async saveInfo() {
            // send save event to parent
            this.is_loading = true
            this.is_saving = true
            // 更新
            // Update
            if (this.aimodel_id) {

                try {
                    let res = null
                    // AIモデル更新
                    res = await this.$store.dispatch('updateAiModel', { model_id: this.aimodel_id, data:this.aimodel })

                    // AIモデルファイル更新・削除
                    res = await this.updateDeleteExistModelFiles()

                    // モデルファイルの登録
                    res = await this.createModelFile(this.aimodel_id)

                    this.$emit("onSuccessUpdateAiModel", res)
                    this.is_show = false

                    console.log(res);

                } catch (err) {
                    this.$emit("onFailedUpdateAiModel", err)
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
                    this.aimodel.contract = this.loggedInUser.contract

                    // AIモデル作成
                    res = await this.$store.dispatch('createAiModel', this.aimodel)
                    const created_ai_model_id = res.data.id

                    // モデルファイルの登録
                    res = await this.createModelFile(created_ai_model_id)

                    this.$emit("onSuccessCreateAiModel", res)
                    this.is_show = false
                    console.log(res);
                } catch (err) {
                    this.$emit("onFailedCreateAiModel", err)
                    console.log(err);
                } finally {
                    this.is_loading = false
                    this.is_saving = false
                }
            }
        },
        // モデルファイルの登録
        async createModelFile(model_id) {
            if (this.new_model_files.length == 0) return

            const sub_folder_name = this.$Utils.generateUUID()

            for (let index=0; index<this.new_model_files.length; index++) {
                const new_file = this.new_model_files[index]

                // ファイル追加用データ生成
                const data = {
                    ai_model: model_id,
                    sub_folder_name: sub_folder_name,
                    file_name: new_file.name,
                    weight_file: new_file,
                    is_active: this.$Utils.getFileExtension(new_file.name) == 'json' ? true : false
                }

                try {
                    const res = await this.$store.dispatch('createAiModelFile', data)
                    console.log(res)
                } catch (err) {
                    console.log(err)
                }
            }

            // 選択されているファイルを解除
            this.new_model_files = []
        },
        // 既存のAIモデル情報を更新・削除
        async updateDeleteExistModelFiles() {

            // 削除されたモデルファイルを削除
            for (let index in this.deleted_model_files) {
                try {
                    const res = await this.$store.dispatch('deleteAiModelFile', this.deleted_model_files[index].id)
                    console.log(res)
                } catch (err) {
                    console.log(err)
                }
            }
            this.deleted_model_files = []

            // 新しくモデルファイルが選択された場合、既存のモデルファイル
            // は、アクティブ（is_active）をOFFにする
            if (this.new_model_files.length != 0) {
                for (let index in this.model_files) {
                    try {
                        const data = {
                            model_file_id: this.model_files[index].id,
                            data: {
                                is_active : false,
                            },
                        }
                        const res = await this.$store.dispatch('updateAiModelFile', data)
                        console.log(res)
                    } catch (err) {
                        console.log(err)
                    }
                }
            } else {
                for (let index in this.model_files) {

                    let find_index = this.selected_model_files.findIndex(f => f.id == this.model_files[index].id)
                    let is_active = find_index >= 0 ? true : false

                    try {
                        const data = {
                            model_file_id: this.model_files[index].id,
                            data: {
                                is_active : is_active,
                            },
                        }
                        const res = await this.$store.dispatch('updateAiModelFile', data)
                        console.log(res)
                    } catch (err) {
                        console.log(err)
                    }
                }
            }

        },
        // 閉じるボタン押下
        // click cancel button
        closeInfo() {
            // send close event to parent
            this.is_show = false
        },
        // モデルファイルの一括削除
        deleteAllModelFile() {
            this.showAllDeleteModelFileDialog = true
        },
        // モデルファイル削除
        deleteModelFile(model_file) {
            this.delete_file = model_file
            this.showDeleteModelFileDialog = true
        },
        // モデルファイル削除ダイアログ
        // 削除ボタン押下
        deleteModelFileDialog() {
            var deleted_model_file_index = this.model_files.indexOf(this.delete_file)
            if (deleted_model_file_index < 0) {
                this.showDeleteModelFileDialog = false
                return
            }

            // テンポラリ削除ファイル一覧に追加
            this.deleted_model_files.push(this.delete_file)
            // ファイル一覧から削除
            this.model_files.splice(deleted_model_file_index, 1)

            this.showDeleteModelFileDialog = false
        },
        // モデルファイル削除ダイアログ
        // 閉じるボタン押下
        closeDeleteModelFileDialog() {
            this.showDeleteModelFileDialog = false
        },
        // モデルファイル削除ダイアログ
        // 一括削除ボタン押下
        deleteAllModelFileDialog() {
            this.deleted_model_files = this.deleted_model_files.concat(this.model_files)
            // ファイル一覧から削除
            this.model_files = []

            this.showAllDeleteModelFileDialog = false
        },
        // モデルファイル削除ダイアログ
        // 一括削除閉じるボタン押下
        closeAllDeleteModelFileDialog() {
            this.showAllDeleteModelFileDialog = false
        },

        checkRoboflowInfo() {
            if ((this.aimodel.rf_workspace_name == "" && this.aimodel.rf_project_name == "") ||
                (this.aimodel.rf_workspace_name != "" && this.aimodel.rf_project_name != "")) {
                this.rf_workspace_name_error = false
                this.rf_workspace_name_error_message = ""
                this.rf_project_name_error = false
                this.rf_project_name_error_message = ""
            } else if (this.aimodel.rf_workspace_name == "") {
                this.rf_workspace_name_error = true
                this.rf_workspace_name_error_message = this.$t('aimodel.error.enter_rf_workspace_name')
                this.rf_project_name_error = false
                this.rf_project_name_error_message = ""
            } else if (this.aimodel.rf_project_name == "") {
                this.rf_workspace_name_error = false
                this.rf_workspace_name_error_message = ""
                this.rf_project_name_error = true
                this.rf_project_name_error_message = this.$t('aimodel.error.enter_rf_project_name')
            }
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
