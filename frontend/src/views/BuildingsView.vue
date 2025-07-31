<template>
    <v-main>

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container class="px-16" fluid>

            <!-- 物件 -->
            <div class="mt-5">
                {{ $t('building.list') }}
            </div>
            <v-card>
                <div class="d-flex pa-4" flat>
                    <!-- 新規作成ボタン -->
                    <div class="align-self-center">
                        <v-btn
                            color="primary"
                            @click="onCreateBuildingButton()"
                            :loading="is_loading_buildings">
                            <v-icon>
                                mdi-new-box
                            </v-icon>
                            {{ $t('common.create') }}
                        </v-btn>
                    </div>
                </div>
                <v-card class="mt-2">
                    <v-card
                        :disabled="is_loading_buildings"
                    >
                        <v-card-title>
                                <v-spacer></v-spacer>
                                <!-- 検索バー search bar -->
                                <v-text-field v-model="search_building" append-icon="mdi-magnify" :label="$t('common.search')">
                                </v-text-field>
                        </v-card-title>
                    <!-- リスト -->
                    <v-data-table
                        style="cursor: pointer"
                        item-key="id"
                        :loading="is_loading_buildings"
                        :loading-text="$t('common.please_wait_now_loading')"
                        single-line
                        hide-details
                        :hide-default-footer="true"
                        :headers="building_headers"
                        :items="buildings"
                        @click:row="onSelectBuilding"
                        :items-per-page="this.$dataTableItemsPerPage">
                        <!-- ステータス status -->
                        <template v-slot:[`item.status`]="{ item }">
                            {{ setStateText(item.status) }}
                        </template>

                        <!-- 作成日 created_at -->
                        <template v-slot:[`item.created_at`]="{ item }">
                            {{ dateTimeString(item.created_at) }}
                        </template>

                        <!-- 編集 edit button -->
                        <template v-slot:[`item.edit`]="{ item }">
                            <v-icon class="mr-2"  @click.stop="onEditBuildingButton(item)">
                                mdi-text-box-edit-outline
                            </v-icon>
                        </template>

                        <!-- 削除ボタン delete button -->
                        <template v-slot:[`item.delete`]="{ item }">
                            <v-icon class="mr-2" color="error" @click.stop="onDeleteBuildingButton(item)">
                                mdi-delete-outline
                            </v-icon>
                        </template>

                        <!-- カスタム ページャー-->
                        <template v-slot:footer>
                            <v-pagination
                                v-show="building_page_count > 0"
                                v-model="building_page"
                                :length="building_page_count"
                                :total-visible="10"
                            >
                            </v-pagination>
                        </template>
                    </v-data-table>
                    </v-card>
                </v-card>
            </v-card>

            <!-- Activity List -->
            <ActivityListView
                :activity_type="1"
                ref="ActivityListView"
                @onSelectActivity="onSelectActivity"
            >
            </ActivityListView>

        </v-container>

        <!-- building information view -->
        <BuildingInformationView
            ref="buildingInformationView"
            @onSuccessUpdateBuilding="onSuccessUpdateBuilding"
            @onFailedUpdateBuilding="onFailedUpdateBuilding"
            @onSuccessCreateBuilding="onSuccessCreateBuilding"
            @onFailedCreateBuilding="onFailedCreateBuilding"
        >
        </BuildingInformationView>

        <!-- building delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteBuildingMessage.title"
            :message="deleteBuildingMessage.message"
            :isOpen="showDeleteBuildingDialog"
            @deleteItem="deleteBuildingDialog"
            @closeDelete="closeDeleteBuildingDialog"
        >
        </DeleteVerifyDialogView>
        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

    </v-main>
</template>

<script>
import HeaderView from '../components/HeaderView'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { mapState } from 'vuex'
import { dateTimeString } from '../helper/datetime'
import BuildingInformationView from '../components/BuildingInformationView'
import ActivityListView from '../components/ActivityListView'

export default {
    components: {
        HeaderView,
        DeleteVerifyDialogView,
        SnackView,
        BuildingInformationView,
        ActivityListView,
    },
    computed: {
        ...mapState({
            currentUser: state => state.account.loggedInUser,
            buildings: state => state.building.buildings.results,
            buildings_count: state => state.building.buildings.count,
            predictions: state => state.prediction.predictions.results,
            predictions_count: state => state.prediction.predictions.count,
        }),
        building_page_count: function() {
            return this.$Utils.calcPageCount(this.buildings_count);
        },
        activity_page_count: function() {
            return this.$Utils.calcPageCount(this.predictions_count);
        },
    },
    data() {
        return {
            /**
             * 物件情報関連
             */
            is_loading_buildings: false,
            search_building: "",
            building_headers: [
                {
                    text: this.$t('building.name'),
                    align: 'start',
                    sortable: false,
                    value: 'name',
                },
                {
                    text: this.$t('building.design_company'),
                    value: 'design_company',
                },
                {
                    text: this.$t('building.status'),
                    value: 'status',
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
                    value: 'edit',
                    align: 'right'
                },
                {
                    text: '',
                    sortable: false,
                    value: 'delete',
                    align: 'right'
                },
            ],
            status_text: {
                0: '未対応', 1: '対応中', 2: '対応済み',
            },
            building_page: 1,

            // ダイアログ
            delete_building: null,
            showDeleteBuildingDialog: false,
            deleteBuildingMessage: {title: this.$t('building.delete_dialog.title'), message: this.$t('building.delete_dialog.message'),},
        }
    },
    watch: {
        /**
         * 物件関連
         */
        // pager変更時に物件を最取得
        building_page: function() {
            this.fetchBuildings()
            console.log(this.building_page)
        },
        // 物件リストのページ数を計算する
        building_page_count: function() {
            if(0 < this.building_page_count && this.building_page_count < this.building_page) {
                this.building_page = this.building_page_count;
            }
        },
        // 物件検索
        search_building: async function() {
            this.building_page = 1;
            this.fetchBuildings();
        },
        // 推論履歴検索
        search_activity: async function() {
            this.activity_page = 1;
            this.fetchPredictions();
        },

    },
    mounted: function () {
        document.title = this.$t('appbar.menus.buildings')
        // 初期データ取得
        this.fetchAll()
    },
    methods: {
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },

        // 初期データ取得
        async fetchAll() {
            this.is_loading_buildings = true
            try {
                var res = null
                // 物件
                res = await this.fetchBuildings()
                console.log(res)
                res = await this.$store.dispatch('fetchAiModels')
                console.log(res)
            } catch (err) {
                console.log(err)
            } finally {
                this.is_loading_buildings = false
            }
        },

        /**
         * 物件関連
         */
        // ステータスの文字列を取得
        setStateText(status) {
            return this.status_text[status]
        },
        // 物件一覧取得
        async fetchBuildings() {
            // get buildings
            this.is_loading_buildings = true
            try {
                const res = await this.$store.dispatch('fetchBuildings', { page: this.building_page, search: this.search_building })
                console.log(res);
            } catch (err) {
                console.log(err);
            } finally {
                this.is_loading_buildings = false
            }
        },
        // 物件新規作成
        // Create building
        onCreateBuildingButton() {
            this.$refs.buildingInformationView.initBuilding()
            this.$refs.buildingInformationView.showDialog(true)
        },
        // 物件編集
        // Edit building
        onEditBuildingButton(building) {
            var edit_building = {}
            Object.assign(edit_building, building)
            this.$refs.buildingInformationView.setEditBuilding(edit_building)
            this.$refs.buildingInformationView.showDialog(true)
            console.log(building)
        },
        // 物件編集ダイアログ 作成成功
        onSuccessCreateBuilding(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_create'))
            this.building_page = 1
            this.fetchBuildings()
            console.log(res)
        },
        // 物件編集ダイアログ 作成失敗
        onFailedCreateBuilding(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },
        // 物件編集ダイアログ 更新成功
        onSuccessUpdateBuilding(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_update'))
            console.log(res)
        },
        // 物件編集ダイアログ 更新失敗
        onFailedUpdateBuilding(err) {
            this.$refs.snackView.showError(err.request.response)
            console.log(err)
        },

        // 物件削除
        // Delete building
        onDeleteBuildingButton(building) {
            this.delete_building = building
            this.showDeleteBuildingDialog = true
            console.log(building)
        },
        // 物件削除ダイアログ 了解
        async deleteBuildingDialog() {
            try {
                const res = await this.$store.dispatch('deleteBuilding', this.delete_building.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.showDeleteBuildingDialog = false
                this.delete_ai_model = null
                console.log(res);
                this.fetchBuildings()
            } catch (err) {
                    this.$refs.snackView.showError(err.request.response)
                    this.showDeleteBuildingDialog = false
                    console.log(err);
            }
            this.showDeleteBuildingDialog = false
        },
        // 物件削除ダイアログ 閉じる
        closeDeleteBuildingDialog() {
            this.showDeleteBuildingDialog = false
        },

        // 物件リスト選択
        async onSelectBuilding(building) {
            await this.$store.dispatch('setSelectedBuilding', building)
            await this.$store.dispatch('fetchPredictions', {building_id: building.id, page: 1})
            this.$router.push({ name: 'building'});
        },

        // 推論削除
        // Delete AI Model
        onDeleteActivityButton(activity) {
            self.delete_activity = activity
            this.showDeleteActivityDialog = true
            console.log(activity)
        },

        // AIモデルカード選択
        // select AI model card
        async onClickBuildingCard(aimodel) {
            const selected_aimodel = this.aimodels.indexOf(aimodel);
            console.log(selected_aimodel)

            if (selected_aimodel >= 0) {
                this.setLoading(true)
                try {
                    var res = null
                    // 選択されてAIモデル情報をstateに設定
                    // set selected ai model to state
                    res = await this.$store.dispatch('setSelectedBuilding', aimodel)
                    // 過去の推論情報を取得
                    res = await this.$store.dispatch('fetchPredictions', { model_id: aimodel.id, page: 1 })
                    // アノテーション情報を取得
                    res = await this.$store.dispatch('fetchAnnotations', {
                        model_id: aimodel.id,
                        page: 1,
                        ordering: '-created_at',
                        only_no_uploaded: false
                    })
                    // クラスペア
                    res = await this.$store.dispatch('fetchAiModelClassPair', { model_id: aimodel.id })

                    console.log(res)
                    // AI拾い画面に遷移
                    this.$router.push({ name: 'aimodel', params: {id: aimodel.id} });
                } catch (err) {
                    console.log(err)
                } finally {
                    this.setLoading(false)
                }
            }
        },
        // AIモデル削除 了解ボタン押下
        // click ok button
        async deleteBuildingInformationView() {
            try {
                const res = await this.$store.dispatch('deleteBuilding', self.delete_ai_model.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.showDeleteBuildingDialog = false
                self.delete_ai_model = null
                console.log(res);
                this.fetchBuildings()
            } catch (err) {
                    this.$refs.snackView.showError(err.request.response)
                    this.showDeleteBuildingDialog = false
                    console.log(err);
            }
        },
        // AIモデル削除 閉じるボタン押下
        // click close button
        closeDeleteBuildingInformationView() {
            this.showDeleteBuildingDialog = false
        },

        // アクティビティ選択
        onSelectActivity(prediction) {
            // AI拾い画面に遷移
            this.$router.push({ name: 'building', params: {prediction: prediction} });
        },
    },
}
</script>

<style lnag="sass">
</style>
