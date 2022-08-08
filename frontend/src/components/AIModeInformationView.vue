<template>
    <v-dialog :value="is_show" persistent max-width="600">
        <v-card height="600">
            <v-card-title>
                {{ $t('aimodel.settings') }}
            </v-card-title>

            <v-tabs v-model="tabs">
                <v-tab key="0">{{ $t('aimodel.tab_baseinfo') }}</v-tab>
                <v-tab key="1">{{ $t('aimodel.tab_modelfile') }}</v-tab>
                <v-tab key="2">{{ $t('aimodel.tab_other') }}</v-tab>
            </v-tabs>

            <v-tabs-items v-model="tabs">
                <v-tab-item key="0" transition="false">
                    <v-container class="pa-5">
                        <v-text-field
                            :label="$t('aimodel.ai_model_name')"
                            :placeholder="$t('aimodel.ai_model_name')"
                            outlined
                            :value="ai_model.name"
                            :rules="requireRule"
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
                            :value="ai_model.overview"
                            ></v-textarea>
                    </v-container>
                </v-tab-item>
                <v-tab-item key="1" transition="false">
                    <v-container class="pa-5">
                        <v-file-input
                            ></v-file-input>
                        <v-data-table
                            v-model="selected_files"
                            :headers="headers"
                            :items="desserts"
                            :single-select="singleSelect"
                            item-key="name"
                            show-select
                            class="elevation-1"
                            >
                        </v-data-table>
                    </v-container>
                </v-tab-item>
                <v-tab-item key="2" transition="false">
                    <v-container class="pa-5">

                        <v-switch
                            inset
                            :label="$t('aimodel.tiling')"
                            :value="ai_model.tiling"
                        ></v-switch>
                        <div class="d-flex">
                            <v-text-field
                                :label="$t('aimodel.tiling_width')"
                                :placeholder="$t('aimodel.tiling_width')"
                                outlined
                                :value="ai_model.tile_width"
                                >
                                </v-text-field>
                            <v-spacer></v-spacer>
                            <v-text-field
                                :label="$t('aimodel.tiling_height')"
                                :placeholder="$t('aimodel.tiling_height')"
                                outlined
                                :value="ai_model.tile_height"
                                >
                                </v-text-field>
                        </div>
                        <v-text-field
                            :label="$t('roboflow.workspace_name')"
                            :placeholder="$t('roboflow.workspace_name')"
                            outlined
                            >
                            </v-text-field>
                        <v-text-field
                            label="Roboflow プロジェクト名"
                            placeholder="Roboflow プロジェクト名"
                            outlined
                            >
                            </v-text-field>
                    </v-container>
                </v-tab-item>
            </v-tabs-items>

            <v-divider></v-divider>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="saveInfo()">
                    {{ $t('common.save') }}
                </v-btn>
                <v-btn @click="closeInfo()">
                    {{ $t('common.close') }}
                </v-btn>
            </v-card-actions>
        </v-card>

    </v-dialog>
</template>

<script>

export default {
    components: {
    },
    data() {
        return {
            is_show: false,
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
            selected_files: []
        }
    },
    methods: {
        init_ai_model() {
            this.ai_model = {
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
            this.ai_model = ai_model;
        },
        saveInfo() {
            // send save event to parent
            this.$emit("onAiModelInformationOKButton", this.ai_model)
            this.is_show = false
        },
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
