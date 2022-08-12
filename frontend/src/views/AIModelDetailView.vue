<template>
    <div>
        <!-- ヘッダー header -->
        <HeaderView></HeaderView>
        <!-- メイン main -->
        <v-main>
            <v-container class="px-16" fluid>
                <v-row>
                    <v-col cols="2">
                        <v-sheet elevation="2" min-height="85vh" rounded="lg"  class="pa-2">
                            <v-list>
                                <v-subheader>
                                    <v-row align="center">
                                         {{ aimodel.name }}
                                        <v-spacer></v-spacer>
                                        <v-btn
                                            icon
                                            @click="onClickAiModelSettingButton">
                                            <v-icon>
                                                mdi-cog
                                            </v-icon>
                                        </v-btn>
                                    </v-row>
                                </v-subheader>
                                <v-divider></v-divider>
                                <v-list-item-group
                                    v-model="active_status"
                                    color="primary"
                                    mandatory
                                    >
                                    <v-list-item
                                        v-for="(menu, i) in menus"
                                        :key="i"
                                        link
                                        >
                                        <v-list-item-icon>
                                            <v-icon v-text="menu.icon"></v-icon>
                                        </v-list-item-icon>
                                        <v-list-item-content>
                                            <v-list-item-title>
                                                {{ menu.text }}
                                            </v-list-item-title>
                                        </v-list-item-content>
                                    </v-list-item>
                                </v-list-item-group>
                            </v-list>
                        </v-sheet>
                    </v-col>

                    <v-col>
                        <v-sheet elevation="2" min-height="85vh" rounded="lg">
                            <v-container class="d-flex justify-center" fluid>

                                <!-- ファイルドラッグ&ドロップ  -->
                                <FileDragAndDropView v-if="active_status==status.FILE_DRAG_AND_DROP" />

                                <!-- 推論 predict -->
                                <PredictView  v-else-if="active_status==status.PREDICT" />

                                <!-- アノテーション annotatin list-->
                                <PredictionListView  v-else-if="active_status==status.HISTORY_LIST"/>

                                <!-- アノテーション annotatin list-->
                                <AnnotationListView v-else-if="active_status==status.ANNOTATION_LIST"/>

                                <!-- クラス一覧 class list -->
                                <ClassListView v-else-if="active_status==status.CLASS_LIST" />

                            </v-container>

                        </v-sheet>

                    </v-col>
                </v-row>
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
        </v-main>
    </div>
</template>

<script>
import { mapState } from 'vuex'
import SnackView from '../components/SnackView'
import HeaderView from '../components/HeaderView'
import FileDragAndDropView from '../components/FileDragAndDropView'
import PredictView from '../components/PredictView'
import PredictionListView from '../components/PredictionListView'
import AnnotationListView from '../components/AnnotationListView'
import ClassListView from '../components/ClassListView'
import AIModeInformationView from '../components/AIModeInformationView.vue'

export default {
    components: {
        HeaderView,
        FileDragAndDropView,
        PredictView,
        PredictionListView,
        AnnotationListView,
        ClassListView,
        AIModeInformationView,
        SnackView
    },
    computed: {
        ...mapState({
            aimodels: state => state.aimodel.aimodels.results,
        })
    },
    data() {
        return {
            aimodel: null,
            active_status: 0,
            status: {
                FILE_DRAG_AND_DROP: 0,
                PREDICT: 1,
                HISTORY_LIST: 2,
                ANNOTATION_LIST: 3,
                CLASS_LIST: 4,
            },
            menus: [
                { text: this.$t('common.file_select'), icon: 'mdi-cloud-upload' },
                { text: this.$t('aimodel.predict'), icon: 'mdi-image-filter-center-focus-weak' },
                { text: this.$t('aimodel.history'), icon: 'mdi-clipboard-text-clock-outline' },
                { text: this.$t('aimodel.annotation'), icon: 'mdi-vector-square' },
                { text: this.$t('aimodel.class'), icon: 'mdi-tag-outline' },
            ],

        }
    },
    mounted: function () {
        if (typeof this.$route.params['id'] !== "undefined") {
            this.getAiModelObject(this.$route.params['id'])
        }
    },
    methods: {
        // モデルIDからAIモデル取得する
        // 推論履歴、アノテーション情報も取得する
        // retreive ai model by id
        getAiModelObject(aimodel_id) {
            let filtered_model = this.aimodels.filter(aimodel => aimodel.id == aimodel_id)
            if (filtered_model.length == 1) {
                this.aimodel = filtered_model[0]

                // 選択されてAIモデル情報をstateに設定
                // set selected ai model to state
                this.$store.dispatch('setSelectedAiModel', this.aimodel)

                // 過去の推論情報を取得
                this.$store.dispatch('fetchPredictions', this.aimodel.id)
                    .then(res => {
                        console.log(res);
                        // アノテーション情報を取得
                        this.$store.dispatch('fetchAnnotations', this.aimodel.id)
                            .then(res => {
                                console.log(res);
                            })
                            .catch(err => {
                                console.log(err);
                            })
                    })
                    .catch(err => {
                        console.log(err);
                    })
            }
        },
        // AIモデル設定ボタン押下
        // click ai model settting button
        onClickAiModelSettingButton() {
            var edit_aimodel = {}
            Object.assign(edit_aimodel, this.aimodel)
            this.$refs.aiModelDialog.setEditAiModel(edit_aimodel)
            this.$refs.aiModelDialog.showDialog(true)
        },

        // AIモデル編集ダイアログ 更新成功
        onSuccessUpdateAiModel(res) {
            this.getAiModelObject(this.aimodel.id)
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
            console.log(res)
        },
        // AIモデル編集ダイアログ 作成失敗
        onFailedCreateAiModel(err) {
            console.log(err)
        },
    }
}
</script>

<style lnag="sass">
</style>
