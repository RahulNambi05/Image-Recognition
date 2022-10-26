<template>
    <v-container fluid>

        <div class="d-flex mb-6" flat>
            <!-- 全ON -->
            <div class="align-self-center">
                <v-btn
                    color="secondary"
                    @click="onSelectAllButton()"
                    :loading="is_loading_annotations"
                >
                    <v-icon>
                        mdi-checkbox-marked-outline
                    </v-icon>
                    {{ $t('common.all_on') }}
                </v-btn>
            </div>
            <!-- 全OFF -->
            <div class="align-self-center ml-2">
                <v-btn
                    color="secondary"
                    @click="onDeSelectAllButton()"
                    :loading="is_loading_annotations"
                >
                    <v-icon>
                        mdi-checkbox-blank-outline
                    </v-icon>
                    {{ $t('common.all_off') }}
                </v-btn>
            </div>
            <!-- アップロード -->
            <div class="align-self-center ml-6">
                <v-btn
                    color="primary"
                    @click="onUploadAnnotation()"
                    :disabled="uploadBtnDisabled"
                    :loading="is_loading_annotations"
                    v-if="isRoboflowAvailable()"
                >
                    <v-icon>
                        mdi-cloud-upload
                    </v-icon>
                    {{ $t('common.upload') }}
                </v-btn>
            </div>
            <!-- 一括削除 -->
            <div class="align-self-center ml-6">
                <v-btn
                    color="error"
                    @click="onDeleteCheckedAnnotationButton()"
                    :disabled="bulkDeleteBtnDisabled"
                    :loading="is_loading_annotations"
                >
                    <v-icon>
                        mdi-delete
                    </v-icon>
                    {{ $t('common.bulk_delete') }}
                </v-btn>
            </div>
            <!-- 未アップロードのみ -->
            <div flat class="ml-auto">
                <v-switch
                    inset
                    v-model="only_no_uploaded"
                    :label="$t('annotation.only_no_uploaded')"
                    :disabled="is_loading_annotations"
                ></v-switch>
            </div>
            <!-- 降順・昇順 -->
            <v-btn-toggle
                rounded
                mandatory
                class="align-self-center ml-6"
                v-model="disp_order"
                >
                <v-btn :disabled="is_loading_annotations">
                    <v-icon>mdi-sort-descending</v-icon>
                </v-btn>
                <v-btn :disabled="is_loading_annotations">
                    <v-icon>mdi-sort-ascending</v-icon>
                </v-btn>
            </v-btn-toggle>
        </div>

        <!-- アノテーション annotation-->
        <v-card
            oulined
            class="mt-2 d-flex flex-wrap"
            :loading="is_loading_annotations"
            :disabled="is_loading_annotations"
        >

            <!-- AIモデル -->
            <v-card
                class="ma-2 justify-space-between"
                v-for="annotation of getCardViewData"
                :key="annotation.id"
                @click="onSelectAnnotationCard(annotation)"
                v-show="!only_no_uploaded || (only_no_uploaded && !annotation.rf_uploaded)"
                >
                    <v-img
                        height="200"
                        width="300"
                        :src="annotation.thumbnail"
                    >

                    <v-card-title>
                        <v-chip
                            color="success"
                            label
                            v-show="annotation.rf_uploaded"
                            >
                            <v-icon left>
                                mdi-check-circle-outline
                            </v-icon>
                                {{ $t('common.uploaded') }}
                        </v-chip>
                    </v-card-title>

                    </v-img>
                    <v-card-subtitle class="d-flex flex-column">
                        <v-row align="center">
                            <!-- チェックボックス @click.stop="" で通知停止-->
                            <v-checkbox
                                dense
                                v-model="checked_annotations"
                                :value="annotation.id"
                                @click.stop=""
                            >
                            </v-checkbox>
                            <div class="ml-auto">
                                {{ $t('common.created_at') }} {{ dateTimeString(annotation.created_at) }}
                            </div>
                        </v-row>
                        <v-row  class="ml-auto">
                            {{ annotation.created_by_name }}
                        </v-row>
                    </v-card-subtitle>

                    <v-card-actions>
                        <v-spacer></v-spacer>
                        <v-btn icon @click.stop="onDeleteAnnotationButton(annotation)">
                            <v-icon color="error">
                                mdi-delete-outline
                            </v-icon>
                        </v-btn>

                    </v-card-actions>
            </v-card>


        </v-card>

        <v-pagination
            v-show="page_count > 1"
            class="mt-2"
            v-model="page"
            :length="page_count"
            :total-visible="10"
            :disabled="is_loading_annotations"
        >
        </v-pagination>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

        <!-- annotation delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteAnnotationMessage.title"
            :message="deleteAnnotationMessage.message"
            :isOpen="showDeleteAnnotationDialog"
            @deleteItem="deleteAnnotationDialog"
            @closeDelete="closeDeleteAnnotationDialog"
        >
        </DeleteVerifyDialogView>

        <!-- delete checked annotations -->
        <DeleteVerifyDialogView
            :title="deleteCheckedAnnotationMessage.title"
            :message="deleteCheckedAnnotationMessage.message"
            :isOpen="showDeleteCheckedAnnotationDialog"
            @deleteItem="deleteCheckedAnnotationDialog"
            @closeDelete="closeCheckedDeleteAnnotationDialog"
        >
        </DeleteVerifyDialogView>

        <v-overlay :value="uploading">
            <v-progress-circular
            indeterminate
            size="64"
            ></v-progress-circular>
        </v-overlay>

    </v-container>
</template>

<script>
import { mapState } from 'vuex'
import _ from 'lodash'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import { dateTimeString } from '../helper/datetime'

export default {

    components: {
        SnackView,
        DeleteVerifyDialogView
    },
    computed: {
        ...mapState({
            annotations: state => state.annotation.annotations.results,
            annotations_count: state => state.annotation.annotations.count,
            selected_aimodel: state => state.aimodel.selected_aimodel,
            contracts: state => state.account.contracts.results,
        }),
        page_count: function() {
            return this.$Utils.calcPageCount(this.annotations_count);
        },
        getCardViewData: function() {
            let dataCount = this.$dataTableItemsPerPage < this.annotations_count ? this.$dataTableItemsPerPage : this.annotations_count
            return this.annotations.slice(0, dataCount)
        },
    },
    data() {
        return {
            disp_order: 0,
            only_no_uploaded: false,
            is_loading: false,
            delete_annotation: {},
            checked_annotations: [],
            page: 1,
            uploadBtnDisabled: true,
            bulkDeleteBtnDisabled: true,
            uploading: false,

            // 単一削除
            showDeleteAnnotationDialog: false,
            deleteAnnotationMessage: {title: this.$t('annotation.delete_dialog.title'), message: this.$t('annotation.delete_dialog.message'),},

            // 選択一括削除
            showDeleteCheckedAnnotationDialog: false,
            deleteCheckedAnnotationMessage: {title: this.$t('annotation.delete_checked_dialog.title'), message: this.$t('annotation.delete_checked_dialog.message'),},

            is_loading_annotations: false,
            }
    },
    watch: {
        // 一覧の昇順・降順変更
        disp_order: function() {
           this.fetchAnnotations()
        },
        page: function() {
            this.fetchAnnotations()
        },
        checked_annotations: function() {
            if (this.checked_annotations.length == 0) {
                this.uploadBtnDisabled = true
                this.bulkDeleteBtnDisabled = true
            }
            else {
                this.uploadBtnDisabled = false
                this.bulkDeleteBtnDisabled = false
            }
        },
        page_count: function() {
            if(0 < this.page_count && this.page_count < this.page) {
                this.page = this.page_count;
            }
        },
        only_no_uploaded: function() {
            this.fetchAnnotations()
        },
    },
    methods: {
        // 日付文字列取得
        // get datetime string
        dateTimeString(datetime) {
            return dateTimeString(datetime)
        },
        // 過去の推論情報を取得
        async fetchAnnotations() {
            this.is_loading_annotations = true
            try {
                let ordering = this.disp_order ? "created_at" : "-created_at"
                const res = await this.$store.dispatch('fetchAnnotations', {
                    model_id: this.selected_aimodel.id,
                    page: this.page,
                    ordering: ordering,
                    only_no_uploaded: this.only_no_uploaded
                })
                console.log(res);

                // チェック状態を更新するためコピー
                this.checked_annotations = _.cloneDeep(this.checked_annotations)
            } catch (err) {
                console.log(err);
            } finally {
                this.is_loading_annotations = false
            }
        },
        // 過去の拾い情報を選択
        onSelectAnnotationCard(annotation) {
            const selected_annotation = this.annotations.indexOf(annotation);
            console.log(selected_annotation)
            if (selected_annotation >= 0) {
                // AI拾い画面に遷移
                this.$emit('onSelectedAnnotation', annotation)
            }
        },
        // 全ONボタン押下
        onSelectAllButton() {
            let annotation_ids = this.annotations.map(annotation => annotation.id)
            console.log(annotation_ids)
            this.checked_annotations = annotation_ids
        },
        // 全OFFボタン押下
        onDeSelectAllButton() {
            this.checked_annotations = []
        },
        // アップロードボタン押下
        async onUploadAnnotation() {
            if(this.checked_annotations.length == 0) {
                return
            }
            this.uploading = true
            try {
                const res = await this.$store.dispatch('uploadAnnotation', this.checked_annotations)
                this.$refs.snackView.showSuccess(this.$t('common.success_upload'))
                await this.fetchAnnotations()
                this.checked_annotations = []
                console.log(res)
            } catch (err) {
                this.$refs.snackView.showError(err.request.response)
                this.showDeleteAnnotationDialog = false
                console.log(err)
            } finally {
                this.uploading = false
            }

        },
        // アノテーション削除 確認ダイアログを表示
        onDeleteAnnotationButton(annotation) {
            this.delete_annotation = annotation
            this.showDeleteAnnotationDialog = true
            console.log(annotation)
        },
        // アノテーション削除ダイアログ 了解ボタン押下
        // click ok button
        async deleteAnnotationDialog() {

            try {
                const res = await this.$store.dispatch('deleteAnnotation', this.delete_annotation.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                await this.fetchAnnotations()
                this.showDeleteAnnotationDialog = false
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(err.request.response)
                this.showDeleteAnnotationDialog = false
                console.log(err);
            }

        },
        // アノテーション削除ダイアログ 閉じるボタン押下
        // click cancel button
        closeDeleteAnnotationDialog() {
            this.showDeleteAnnotationDialog = false
        },

        // 選択アノテーション削除 確認ダイアログを表示
        onDeleteCheckedAnnotationButton() {

            this.showDeleteCheckedAnnotationDialog = true

        },
        // アノテーション一括削除ダイアログ 了解ボタン押下
        // click ok button
        async deleteCheckedAnnotationDialog() {
            try {
                const res = await this.$store.dispatch('deleteAnnotation', this.checked_annotations)
                console.log(this.checked_annotations)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.showDeleteCheckedAnnotationDialog = false
                this.checked_annotations = []
                await this.fetchAnnotations()
                console.log(res);
            } catch(err) {
                this.$refs.snackView.showError(err.request.response)
                this.showDeleteCheckedAnnotationDialog = false
                console.log(err);
            }
        },
        // アノテーション一括削除ダイアログ 閉じるボタン押下
        // click cancel button
        closeCheckedDeleteAnnotationDialog() {
            this.showDeleteCheckedAnnotationDialog = false
        },

        isRoboflowAvailable() {
            if (this.contracts.length == 1) {
                let rfApiKey = this.contracts[0].rf_api_key
                if (rfApiKey) {
                    if (this.selected_aimodel.rf_workspace_name != "" && this.selected_aimodel.rf_project_name) {
                        return true
                    } else {
                        return false
                    }
                } else {
                    return false
                }
            } else {
                return true
            }
        },
    }

}

</script>

<style scoped lnag="sass">

</style>
