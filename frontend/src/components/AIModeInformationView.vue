<template>
    <v-dialog :value="is_show" persistent max-width="600">
        <v-card height="600">
            <v-card-title>
                {{ $t('aimodel.settings') }}
            </v-card-title>

            <!-- タブアイテム tab items-->
            <v-tabs v-model="tabs">
                <v-tab key="0">{{ $t('aimodel.tab_baseinfo') }}</v-tab>
                <v-tab key="1">{{ $t('aimodel.tab_modelfile') }}</v-tab>
                <v-tab key="2">{{ $t('aimodel.tab_other') }}</v-tab>
            </v-tabs>

            <v-tabs-items v-model="tabs">
                <!-- 基本情報 Base info-->
                <v-tab-item key="0" transition="false">
                    <v-container class="pa-5">
                        <v-text-field
                            :label="$t('aimodel.ai_model_name')"
                            :placeholder="$t('aimodel.ai_model_name')"
                            outlined
                            v-model="ai_model.name"
                            >
                            <template v-slot:label>
                                {{ $t('aimodel.ai_model_name') }}
                                <v-chip
                                    x-small
                                    color="red"
                                    text-color="white"
                                >
                                {{ $t('common.required') }}
                                </v-chip>
                            </template>
                            </v-text-field>
                        <v-textarea
                            outlined
                            :label="$t('common.overview')"
                            :placeholder="$t('common.overview')"
                            v-model="ai_model.overview"
                            ></v-textarea>
                    </v-container>
                </v-tab-item>
                <!-- AIモデルファイル AI model files-->
                <v-tab-item key="1" transition="false">
                    <v-container class="pa-5">
                        <!-- ファイル -->
                        <v-file-input
                            v-model="model_file"
                            ></v-file-input>
                        <!-- ファイル一覧 -->
                        <v-data-table
                            :headers="headers"
                            item-key="name"
                            show-select
                            :items="ai_model.model_files"
                            >

                            <!-- 作成日 created_at -->
                            <template v-slot:[`item.created_at`]="{ item }">
                                {{ dateTimeString(item.created_at) }}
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
                            v-model="ai_model.image_tiling"
                        ></v-switch>
                        <div class="d-flex">
                            <v-text-field v-if="ai_model.image_tiling"
                                :label="$t('aimodel.tiling_width')"
                                :placeholder="$t('aimodel.tiling_width')"
                                outlined
                                v-model="ai_model.tile_width"
                                >
                                </v-text-field>
                            <v-spacer></v-spacer>
                            <v-text-field v-if="ai_model.image_tiling"
                                :label="$t('aimodel.tiling_height')"
                                :placeholder="$t('aimodel.tiling_height')"
                                outlined
                                v-model="ai_model.tile_height"
                                >
                                </v-text-field>
                        </div>
                        <v-divider class="mb-3" v-if="ai_model.image_tiling"></v-divider>
                        <v-text-field
                            :label="$t('roboflow.workspace_name')"
                            :placeholder="$t('roboflow.workspace_name')"
                            outlined
                            v-model="ai_model.rf_workspace_name"
                            >
                            </v-text-field>
                        <v-text-field
                            label="Roboflow プロジェクト名"
                            placeholder="Roboflow プロジェクト名"
                            outlined
                            v-model="ai_model.rf_project_name"
                            >
                            </v-text-field>
                    </v-container>
                </v-tab-item>
            </v-tabs-items>

            <v-divider></v-divider>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn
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

    </v-dialog>

</template>

<script>
import { mapState } from 'vuex'
import { dateTimeString } from '../helper/datetime'

export default {
    components: {
    },
    computed: {
        ...mapState({
            loggedInUser: state => state.account.loggedInUser,
        })
    },
    data() {
        return {
            is_show: false,
            is_loading: false,
            ai_model_id: '',
            ai_model: {
                name: "",
                overview: "",
                image_tiling: false,
                tile_width: 416,
                tile_height: 416,
                rf_workspace_name: "",
                rf_project_name: "",
            },
            tabs: null,
            model_file: null,
            selected_files: [],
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
            ],

        }
    },
    methods: {
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        init_ai_model() {
            this.ai_model_id = ''
            this.ai_model = {
                contract: "",
                name: "",
                overview: "",
                image_tiling: false,
                tile_width: 416,
                tile_height: 416,
                rf_workspace_name: "",
                rf_project_name: "",
            }
        },
        showDialog(show) {
            this.tabs = 0
            this.is_show = show
        },
        // 編集用AIモデル情報設定
        setEditAiModel(ai_model) {
            this.ai_model_id = ai_model.id
            this.ai_model = ai_model
            delete this.ai_model.id
        },
        // OKボタン押下
        // click OK button
        saveInfo() {
            // send save event to parent
            this.is_loading = true
            // 更新
            // Update
            if (this.ai_model_id) {

                this.$store.dispatch('updateAiModel', { model_id: this.ai_model_id, data:this.ai_model })
                    .then(res => {
                        this.$emit("onSuccessUpdateAiModel", res)
                        this.is_show = false
                        this.is_loading = false
                        console.log(res);
                    })
                    .catch(err => {
                        this.$emit("onFailedUpdateAiModel", err)
                        this.is_loading = false
                        console.log(err);
                    })
            }
            // 新規登録
            // Create
            else {
                this.ai_model.contract = this.loggedInUser.contract.id
                this.$store.dispatch('createAiModel', this.ai_model)
                    .then(res => {
                        this.$emit("onSuccessCreateAiModel", res)
                        this.is_show = false
                        this.is_loading = false
                        console.log(res);
                    })
                    .catch(err => {
                        this.$emit("onFailedCreateAiModel", err)
                        this.is_loading = false
                        console.log(err);
                    })
            }
        },
        // 閉じるボタン押下
        // click cancel button
        closeInfo() {
            // send close event to parent
            this.is_show = false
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
