<template>
    <div>
        <!-- ヘッダー header -->
        <HeaderView
            :showMenuButton = "true"
            @onNavigationMenuButton="onNavigationMenuButton">
        </HeaderView>

        <v-navigation-drawer
            v-model="drawer"
            app
            clipped
            mini-variant
            expand-on-hover>
            <v-list>
                <v-subheader class="pl-4" align="center" >
                    <div style="font-weight: bold; overflow: hidden;">
                        {{ aimodel.name }}
                    </div>
                    <v-spacer></v-spacer>
                    <v-btn
                        icon
                        @click="onClickAiModelSettingButton">
                        <v-icon>
                            mdi-cog
                        </v-icon>
                    </v-btn>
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
        </v-navigation-drawer>
        <!-- メイン main -->
        <v-main>
            <v-container class="px-4" fluid>

                <v-sheet
                    elevation="2"
                    min-height="85vh"
                    rounded="lg"
                    >

                    <v-container class="d-flex justify-center" fluid>

                        <!-- ファイルドラッグ&ドロップ  -->
                        <FileDragAndDropView v-show="active_status==status.FILE_DRAG_AND_DROP"
                            ref="fileDragAndDropView"
                            @onSelectedFiles="onSelectedFiles"
                        />

                        <!-- 推論 predict -->
                        <PredictView v-show="active_status==status.PREDICT"
                            ref="predictView"
                            />

                        <!-- アノテーション annotatin list-->
                        <PredictionListView v-show="active_status==status.HISTORY_LIST"
                            ref="predictionListView"
                            @onSelectedPrediction="onSelectedPrediction"
                        />

                        <!-- アノテーション annotatin list-->
                        <AnnotationListView v-show="active_status==status.ANNOTATION_LIST"
                            ref="annotationListView"
                            @onSelectedAnnotation="onSelectedAnnotation"
                        />

                        <!-- クラス一覧 class list -->
                        <ClassListView v-show="active_status==status.CLASS_LIST"
                            ref="classListView"
                            @updatedAiModelClass="updatedAiModelClass"
                        />

                    </v-container>

                </v-sheet>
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
            aimodel: state => state.aimodel.selected_aimodel,
        }),
    },
    data() {
        return {
            drawer: true,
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
            images: [],
            file_names: [],
            navigationMinStyle: {
                'max-width': '30px',
                'overflow': 'hidden',
                'text-overflow': 'ellipsis',
                'white-space': 'nowrap'
            },
        }
    },
    mounted: function () {

        document.title = this.$t('appbar.menus.aimodels') + " - " + this.aimodel.name

        // 推論の選択
        if (typeof this.$route.params['prediction'] !== "undefined") {
            var prediction = this.$route.params['prediction']

            this.onSelectedPrediction(prediction)
        }
        // アノテーションデータの選択
        else if (typeof this.$route.params['annotation'] !== "undefined") {
            var annotation = this.$route.params['annotation']

            this.onSelectedAnnotation(annotation)
        }
    },
    watch: {
        active_status: function() {
            if (this.active_status != status.PREDICT) {
                this.$refs.predictView.hideClassMenu()
            }
        },
    },
    methods: {

        /**
         * メニューボタン押下
         */
        onNavigationMenuButton() {
            this.drawer = true
        },
        // AIモデル設定ボタン押下
        // click ai model settting button
        onClickAiModelSettingButton() {
            var edit_aimodel = {}
            Object.assign(edit_aimodel, this.aimodel)
            this.$refs.aiModelDialog.setEditAiModel(edit_aimodel)
            this.$refs.aiModelDialog.showDialog(true)
        },
        // 推論結果の選択
        onSelectedPrediction(prediction) {
            this.active_status = this.status.PREDICT

            this.images = []
            this.file_names = []

            this.images.push(prediction.image)
            this.file_names.push(prediction.file_name)

            this.$refs.predictView.setPrediction(prediction)
        },
        // アノテーションの選択
        onSelectedAnnotation(annotation) {
            this.active_status = this.status.PREDICT

            this.images = []
            this.file_names = []

            this.images.push(annotation.image)
            this.file_names.push(annotation.file_name)

            this.$refs.predictView.setAnnotation(annotation)
        },
        // AIモデル編集ダイアログ 更新成功
        async onSuccessUpdateAiModel() {
            try {
                // 選択されているモデル情報を最新に更新
                // update to latest selected ai model
                var res = await this.$store.dispatch('reloadSelectedAiModel', this.aimodel.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_update'))
                this.$refs.predictView.initAIModelUtil()
                console.log(res)
            } catch (err) {
                console.log(err)
            }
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
        // ファイル選択完了
        onSelectedFiles(images, file_names) {
            this.images = images
            this.file_names = file_names

            this.$refs.predictView.setImages(this.images, this.file_names)

            this.active_status = this.status.PREDICT
        },

        updatedAiModelClass() {
            this.$refs.predictView.initAIModelUtil()
        },
    }
}
</script>

<style lnag="sass">
</style>
