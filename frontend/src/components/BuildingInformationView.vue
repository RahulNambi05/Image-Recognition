<template>
    <v-dialog :value="is_show" persistent max-width="600">
        <v-card height="500 " :disabled="is_saving">
            <v-card-title>
                {{ $t('building.information') }}
            </v-card-title>
            <v-divider></v-divider>
            <!-- タブアイテム tab items-->
            <v-tabs v-model="tabs">
                <v-tab key="0">{{ $t('building.tab_basic') }}</v-tab>
            </v-tabs>

            <v-tabs-items v-model="tabs">
                <!-- 基本情報 Base info-->
                <v-tab-item key="0" transition="false">
                    <v-container class="pa-5">
                        <div class="d-flex">
                            <!-- 物件名 building name -->
                            <v-text-field
                                :rules="[rules.required_building_name, rules.same_name_not_available]"
                                :label="$t('building.name')"
                                :placeholder="$t('building.name')"
                                outlined
                                v-model="building.name"
                                :maxlength="max_length.name"
                            >
                                <template v-slot:label>
                                    <FieldRequireChipView>{{ $t('building.name') }}</FieldRequireChipView>
                                </template>
                            </v-text-field>
                        </div>

                        <div class="d-flex">
                            <!-- 設計会社 design company -->
                            <v-text-field
                                :label="$t('building.design_company')"
                                :placeholder="$t('building.design_company')"
                                outlined
                                v-model="building.design_company"
                                :maxlength="max_length.design_company"
                            >
                            </v-text-field>
                        </div>

                        <div class="d-flex">
                            <!-- ステータス status -->
                            <v-select
                                :items="status_list"
                                :label="$t('building.status')"
                                v-model="building.status"
                                item-text="name"
                                item-value="id"
                                outlined
                            >
                                <template v-slot:label>
                                    <FieldRequireChipView>{{ $t('building.status') }}</FieldRequireChipView>
                                </template>
                            </v-select>
                        </div>
                    </v-container>
                </v-tab-item>
            </v-tabs-items>

            <v-divider></v-divider>
            <v-card-actions>
                <v-spacer></v-spacer>
                <!-- 保存ボタン save button -->
                <v-btn
                    :disabled="!is_save_available()"
                    :loading="is_loading"
                    color="primary"
                    @click="saveInfo()">
                    {{ $t('common.save') }}
                </v-btn>
                <!-- 閉じるボタン close button -->
                <v-btn
                    @click="closeInfo()">
                    {{ $t('common.close') }}
                </v-btn>
            </v-card-actions>
        </v-card>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>
    </v-dialog>

</template>

<script>
import { mapState } from 'vuex'
import SnackView from './SnackView'
import _ from 'lodash'

export default {
    components: {
        SnackView,
    },
    computed: {
        ...mapState({
            buildings: state => state.building.buildings.results,
            loggedInUser: state => state.account.loggedInUser,
        })
    },
    data() {
        return {
            // ダイアログ制御
            is_show: false,
            is_loading: false,
            is_saving: false,
            tabs: 0,

            // 物件情報
            building_id: '',
            org_building_name: '',
            building: {
                id: "",
                contract: "",
                name: "",
                design_company: "",
                status: 0,
            },

            status_list: [{id: 0, name:'未対応'}, {id: 1, name:'対応中'}, {id: 2, name:'対応済み'}],

            // バリデーション
            max_length: {
                name: 256,
                design_company: 256,
            },
            rules: {
                required_building_name: value => !!value || this.$t('building.error.enter_name'),
                same_name_not_available: value => {
                    return !this.existSameBuildingName(value) || this.$t('building.error.not_same_name')
                },
            },
        }
    },

    methods: {
        /**
         * 保存可能なデータか判定
         */
         is_save_available() {
            if (this.building.name.length == 0 || this.existSameBuildingName(this.building.name)) {
                return false
            }
            return true
        },

        /**
         * 表示データの初期化
         */
        initBuilding() {
            this.building_id = ''
            this.building = {
                id: "",
                contract: "",
                name: "",
                design_company: "",
                status: 0,
            }
        },

        /**
         * ダイアログ表示制御
         * @param {Boolean} show ダイアログ表示状態
         */
        showDialog(show) {
            this.tabs = 0
            this.is_show = show
        },

        /**
         * 表示情報を設定
         * @param {Object} building 物件情報
         */
        setEditBuilding(building) {
            this.tabs = 0
            this.building_id  = building.id
            this.org_building_name = building.name
            this.building = _.cloneDeep(building)

        },

        /**
         * 保存ボタン押下
         * click save button
         */
        async saveInfo() {
            // send save event to parent
            this.is_loading = true
            this.is_saving = true
            // 更新
            // Update
            if (this.building_id) {
                try {
                    let res = null
                    // 物件更新
                    res = await this.$store.dispatch('updateBuilding', this.building)
                    await this.$store.dispatch('setSelectedBuilding', this.building)
                    this.$emit("onSuccessUpdateBuilding", res)
                    this.is_show = false
                } catch (err) {
                    this.$emit("onFailedUpdateBuilding", err)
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
                    this.building.contract = this.loggedInUser.contract
                    // 物件作成
                    res = await this.$store.dispatch('createBuilding', this.building)

                    this.$emit("onSuccessCreateBuilding", res)
                    this.is_show = false
                } catch (err) {
                    this.$emit("onFailedCreateBuildingClass", err)
                } finally {
                    this.is_loading = false
                    this.is_saving = false
                }
            }
        },

        /**
         * 同じ物件名が存在するか判定
         * @param {String} name 物件名
         */
         existSameBuildingName(name) {
            // 更新時
            // 同一名称でもOK
            if (this.building_id) {
                if (name == this.org_building_name) {
                    return false
                }
            }

            var building = this.buildings.find(building => building.name == name)
            return (typeof building !== "undefined")
        },

        /**
         * 閉じるボタン押下
         * click cancel button
         */
        closeInfo() {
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
