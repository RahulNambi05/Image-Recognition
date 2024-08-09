<template>
    <div>
        <!-- ヘッダー header -->
        <HeaderView
            :showMenuButton = "true"
            @onNavigationMenuButton="onNavigationMenuButton">
        </HeaderView>

        <!-- サイドメニュー -->
        <v-navigation-drawer
            v-model="drawer"
            app
            clipped
            mini-variant
            expand-on-hover>
            <v-list>
                <v-subheader class="pl-4" align="center" >
                    <div style="font-weight: bold; overflow: hidden;">
                        {{ building.name }}
                    </div>
                    <v-spacer></v-spacer>
                    <v-btn
                        icon
                        @click="onClickBuildingSettingButton">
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
                            @importFileError="importFileError"
                        />

                        <!-- 物件 building -->
                        <BuildingDrawingListView v-show="active_status==status.BUILDING_LIST"
                            ref="buildingDrawingListView"
                            @onSelectedPrediction="onSelectedPrediction"
                            @onDrawPredictions="onDrawPredictions"
                        />
                    </v-container>
                </v-sheet>
            </v-container>

            <!-- SnackView View -->
            <SnackView ref="snackView"></SnackView>

            <!-- building information view -->
            <BuildingInformationView
                ref="buildingInformationView"
                @onSuccessUpdateBuilding="onSuccessUpdateBuilding"
                @onFailedUpdateBuilding="onFailedUpdateBuilding"
            >
            </BuildingInformationView>

        </v-main>
    </div>
</template>

<script>
import { mapState } from 'vuex'
import SnackView from '../components/SnackView'
import HeaderView from '../components/HeaderView'
import FileDragAndDropView from '../components/FileDragAndDropView'
import PredictView from '../components/PredictView'
import BuildingDrawingListView from '../components/BuildingDrawingListView'
import BuildingInformationView from '../components/BuildingInformationView'

export default {
    components: {
        SnackView,
        HeaderView,
        FileDragAndDropView,
        PredictView,
        BuildingDrawingListView,
        BuildingInformationView,
    },
    computed: {
        ...mapState({
            building: state => state.building.selected_building,
            aimodels: state => state.aimodel.aimodels.results,
            aimodel: state => state.aimodel.selected_aimodel,
        }),
    },
    data() {
        return {
            // メニュー表示
            drawer: true,
            // アクティブメニュー
            active_status: 0,
            status: {
                FILE_DRAG_AND_DROP: 0,
                PREDICT: 1,
                BUILDING_LIST: 2,
            },
            // メニュー
            menus: [
                { text: this.$t('common.file_select'), icon: 'mdi-cloud-upload' },
                { text: this.$t('aimodel.predict'), icon: 'mdi-image-filter-center-focus-weak' },
                { text: this.$t('building.drawing_list'), icon: 'mdi-pencil-ruler' },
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
        // タブ名
        this.setTabTitle()

        // 推論の選択
        if (typeof this.$route.params['prediction'] !== "undefined") {
            var prediction = this.$route.params['prediction']
            this.onSelectedPrediction(prediction)
        }

    },
    watch: {
        active_status: function() {
            if (this.active_status != status.PREDICT) {
                this.$refs.predictView.hideClassMenu()
            }
        },
        building: function() {
            this.setTabTitle()
        },
    },
    methods: {
        /**
         * タブ名の設定
         */
        setTabTitle() {
            document.title = this.$t('appbar.menus.buildings') + " - " + this.building.name
        },

        /**
         * メニューボタン押下
         */
        onNavigationMenuButton() {
            this.drawer = true
        },

        // 物件情報編集
        /**
         * 物件設定ボタン押下
         * click building setting buttton
         */
        onClickBuildingSettingButton() {
            var edit_building = {}
            Object.assign(edit_building, this.building)
            // ダイアログに情報を設定・表示
            this.$refs.buildingInformationView.setEditBuilding(edit_building)
            this.$refs.buildingInformationView.showDialog(true)
        },

        /**
         * 物件編集ダイアログ 更新成功
         * @param {Response} res
         */
        async onSuccessUpdateBuilding(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'))
            console.log(res)
        },

        /**
         * 物件編集ダイアログ 更新失敗
         * @param {Response} err
         */
        onFailedUpdateBuilding(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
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

        // ファイル選択完了
        onSelectedFiles(images, file_names) {
            this.images = images
            this.file_names = file_names

            this.$refs.predictView.setImages(this.images, this.file_names)

            this.active_status = this.status.PREDICT
        },

        // 選択したファイルのDB保存失敗
        importFileError() {
            this.$refs.snackView.showError(this.$t('prediction.error.import'))
            this.active_status = this.status.FILE_DRAG_AND_DROP
        },

        // 図面の一括表示
        onDrawPredictions(predictions) {
            this.images = predictions.map(prediction => prediction.image)
            this.file_names = predictions.map(prediction => prediction.file_name)
            this.$refs.predictView.setPredictions(predictions)
            this.active_status = this.status.PREDICT
        }
    }
}
</script>

<style lnag="sass">
</style>
