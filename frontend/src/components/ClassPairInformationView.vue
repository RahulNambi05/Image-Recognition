<template>
    <v-dialog :value="is_show" persistent max-width="600">
        <v-card height="600">
            <v-card-title>
                {{ $t('class.pair_settings') }}
            </v-card-title>
            <v-divider></v-divider>
            <!-- タブアイテム tab items-->
            <v-tabs v-model="tabs">
                <v-tab key="0">{{ $t('class.tab_baseinfo') }}</v-tab>
            </v-tabs>

            <v-tabs-items v-model="tabs">
                <!-- 基本情報 Base info-->
                <v-tab-item key="0" transition="false">
                    <v-container class="pa-5">
                        <div class="d-flex">
                            <!-- メインクラス class -->
                            <v-select v-if="is_show_main_class_field"
                                :items="aimodel.classes"
                                :label="$t('class.name')"
                                v-model="data.main_class"
                                item-text="name"
                                item-value="id"
                                outlined
                                :rules="[rules.required_class_name]"
                            >
                                <template v-slot:label>
                                    <FieldRequireChipView>{{ $t('class.name') }}</FieldRequireChipView>
                                </template>
                            </v-select>
                        </div>

                        <div class="d-flex">
                            <!-- ペアクラス class -->
                            <v-select
                                :items="aimodel.classes"
                                :label="$t('class.pair_name')"
                                v-model="data.set_class"
                                item-text="name"
                                item-value="id"
                                outlined
                                :rules="[rules.required_pair_class_name]"
                            >
                                <template v-slot:label>
                                    <FieldRequireChipView>{{ $t('class.pair_name') }}</FieldRequireChipView>
                                </template>
                            </v-select>
                        </div>

                        <div class="d-flex">
                            <!-- 備考 remarks -->
                            <v-text-field
                                :label="$t('class.remarks')"
                                :placeholder="$t('class.remarks')"
                                outlined
                                v-model="data.remarks"
                                :maxlength="max_length.remarks"
                                ></v-text-field>
                        </div>

                        <v-row align="baseline">
                            <v-col cols="5">
                                <!--最小距離 thresh_min -->
                                <v-text-field
                                    :label="$t('class.min_distance')"
                                    :placeholder="$t('class.min_distance')"
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    outlined
                                    v-model.number="data.thresh_min"
                                    :rules="[rules.required_thresh_min, rules.is_natural_number]"
                                    :error="thresh_min_error"
                                    :error-messages="thresh_min_error_message"
                                    @input="check_thresh()"
                                    >
                                    <template v-slot:label>
                                        <FieldRequireChipView>{{ $t('class.min_distance') }}</FieldRequireChipView>
                                    </template>
                                </v-text-field>
                            </v-col>
                            <v-col cols="2" class="text-center">
                                {{ $t('common.from_to') }}
                            </v-col>
                            <v-col cols="5">
                                <!-- 最大距離 thresh_max -->
                                <v-text-field
                                    :label="$t('class.max_distance')"
                                    :placeholder="$t('class.max_distance')"
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    outlined
                                    v-model.number="data.thresh_max"
                                    :rules="[rules.required_thresh_max, rules.is_natural_number]"
                                    :error="thresh_max_error"
                                    :error-messages="thresh_max_error_message"
                                    @input="check_thresh()"
                                    >
                                    <template v-slot:label>
                                        <FieldRequireChipView>{{ $t('class.max_distance') }}</FieldRequireChipView>
                                    </template>
                                    </v-text-field>
                            </v-col>
                        </v-row>

                    </v-container>
                </v-tab-item>

            </v-tabs-items>

            <v-divider></v-divider>
            <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn
                    color="primary"
                    :disabled="!this.is_save_available()"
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
import _ from 'lodash'

export default {
    components: {
    },
    computed: {
        ...mapState({
            aimodel: state => state.aimodel.selected_aimodel,
        })
    },
    data() {
        return {
            is_show_main_class_field: false,
            is_show: false,
            mode: 0, // 0:create, 1:update
            tabs: 0,
            data : {
                id: null,
                main_class: null,
                set_class: null,
                remarks: "",
                thresh_min: 0.0,
                thresh_max: 1.5,
            },
            max_length: {
                remarks: 64,
            },
            rules: {
                required_class_name: value => !!value || this.$t('class.error.select_class_name'),
                required_pair_class_name: value => !!value || this.$t('class.error.select_pair_class_name'),

                required_thresh_min: value => value !== "" || this.$t('class.error.enter_thresh_min'),
                required_thresh_max: value => value !== "" || this.$t('class.error.enter_thresh_max'),
                is_natural_number: value => {
                    return 0 <= value || this.$t('class.error.is_natural_number')
                },
            },
            thresh_min_error: false,
            thresh_min_error_message: "",
            thresh_max_error: false,
            thresh_max_error_message: "",
        }
    },
    watch: {
    },
    methods: {
        init(is_show_main_class_field = false) {
            this.is_show_main_class_field = is_show_main_class_field
            this.data.id = null
            this.data.main_class = null,
            this.data.set_class = null
            this.data.remarks = "",
            this.data.thresh_min = 0
            this.data.thresh_max = 1.5
        },
        showDialog(show) {
            this.tabs = 0
            this.is_show = show
        },
        // 編集用AIモデルクラスペア情報設定
        setEditAiModelClassPair(class_pair) {
            this.tabs = 0
            this.data = _.cloneDeep(class_pair)
            console.log(this.data)
        },
        // OKボタン押下
        // click OK button
        async saveInfo() {
            // ペアクラス一覧からの編集の場合
            if (this.is_show_main_class_field) {
                // 更新
                // クラスペアの新規作成
                if (this.data.id == null) {

                    const data = {
                        main_class: this.data.main_class,
                        set_class: this.data.set_class,
                        remarks: this.data.remarks,
                        thresh_min: this.data.thresh_min,
                        thresh_max: this.data.thresh_max,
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
                        class_pair_id: this.data.id,
                        data: {
                            main_class: this.data.main_class,
                            set_class: this.data.set_class,
                            remarks: this.data.remarks,
                            thresh_min: this.data.thresh_min,
                            thresh_max: this.data.thresh_max,
                        }
                    }
                    try {
                        const res = await this.$store.dispatch('updateAiModelClassPair', data)
                        console.log(res)
                    } catch (err) {
                        console.log(err)
                    }
                }
                this.$emit("onSuccessUpdateAiModelClassPair", this.data)
                this.is_show = false
            }
            else {
                // 選択されたクラスの名称を設定する
                let index = this.aimodel.classes.findIndex(item => item.id == this.data.set_class)
                if (index >= 0) {
                    this.data.set_class_name = this.aimodel.classes[index].name
                }

                this.$emit("onSuccessUpdateAiModelClassPair", this.data)
                this.is_show = false
            }
        },
        // 閉じるボタン押下
        // click cancel button
        closeInfo() {
            // send close event to parent
            this.is_show = false
        },
        check_thresh() {
            if (this.data.thresh_max <= this.data.thresh_min) {
                this.thresh_min_error = true
                this.thresh_min_error_message = this.$t('class.error.check_thresh_min_value')
                this.thresh_max_error = true
                this.thresh_max_error_message = this.$t('class.error.check_thresh_max_value')
            } else {
                this.thresh_min_error = false
                this.thresh_min_error_message = ""
                this.thresh_max_error = false
                this.thresh_max_error_message = ""
            }
        },
        is_save_available() {
            if (typeof this.data.set_class === "undefined") {
                return false
            } else if (this.data.set_class == null){
                return false
            }
            if (typeof this.data.thresh_min === "undefined") {
                return false
            } else if (this.data.thresh_min.length == 0 || this.data.thresh_min < 0){
                return false
            }
            if (typeof this.data.thresh_max === "undefined") {
                return false
            } else if (this.data.thresh_max.length == 0 || this.data.thresh_max < 0){
                return false
            }
            if (this.data.thresh_max <= this.data.thresh_min) {
                return false
            }
            return true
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
