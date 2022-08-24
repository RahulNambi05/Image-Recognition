<template>
    <v-container fluid>

        <div class="d-flex mb-6" flat>
            <!-- 新規作成 -->
            <div class="align-self-center">
                <v-btn color="primary" @click="onCreateClassButton()">
                    {{ $t('common.create') }}
                </v-btn>
            </div>
        </div>

        <v-card>
            <v-card-title>
            </v-card-title>
            <v-data-table
                style="cursor: pointer"
                item-key="id"
                :loading="is_loading"
                :loading-text="$t('common.please_wait_now_loading')"
                single-line
                hide-details
                hide-default-footer
                :headers="headers"
                :items="selected_aimodel.classes"
                @click:row="onSelectClass">
                <!-- サムネイル thumbnail -->
                <template v-slot:[`item.thumbnail`]="{ item }">
                    <v-avatar class="ma-3" size="40">
                        <v-img :src="item.thumbnail"></v-img>
                    </v-avatar>
                </template>

                <!-- 色 color -->
                <template v-slot:[`item.color`]="{ item }">
                    <v-avatar
                        size="10"
                        :color="item.color">
                    </v-avatar>
                </template>

                <!-- 削除ボタン delete button -->
                <template v-slot:[`item.action`]="{ item }">
                    <v-icon class="mr-2" color="error" @click.stop="onDeleteClassButton(item)">
                        mdi-delete-outline
                    </v-icon>
                </template>
            </v-data-table>
        </v-card>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

        <!-- class delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteClassMessage.title"
            :message="deleteClassMessage.message"
            :isOpen="showDeleteClassDialog"
            @deleteItem="deleteClassDialog"
            @closeDelete="closeDeleteClassDialog"
        >
        </DeleteVerifyDialogView>

        <!-- class pair create / edit dialog-->
        <ClassInformationDialogView
            ref="classinformationView"
            @onSuccessUpdateAiModelClass="onSuccessUpdateAiModelClass"
            @onFailedUpdateAiModelClass="onFailedUpdateAiModelClass"
            @onSuccessCreateAiModelClass="onSuccessCreateAiModelClass"
            @onFailedCreateAiModelClass="onFailedCreateAiModelClass"
            >
        </ClassInformationDialogView>
    </v-container>
</template>

<script>
import { mapState } from 'vuex'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import ClassInformationDialogView from '../components/ClassInformationView.vue'
import { dateTimeString } from '../helper/datetime'

export default {

    components: {
        SnackView,
        DeleteVerifyDialogView,
        ClassInformationDialogView
    },
    computed: {
        ...mapState({
            selected_aimodel: state => state.aimodel.selected_aimodel,
        })
    },
    data() {
        return {
            is_loading: false,

            delete_class: {},
            showDeleteClassDialog: false,
            deleteClassMessage: {title: this.$t('class.delete_dialog.title'), message: this.$t('class.delete_dialog.message'),},

            headers: [
                {
                    text: this.$t('common.thumbnail'),
                    sortable: false,
                    value: 'thumbnail'
                },
                {
                    text: this.$t('common.color'),
                    sortable: false,
                    value: 'color'
                },
                {
                    text: this.$t('class.name'),
                    sortable: false,
                    value: 'name',
                },
                {
                    text: this.$t('class.common_name'),
                    sortable: false,
                    value: 'common_name'
                },
                {
                    text: this.$t('class.remarks1'),
                    sortable: false,
                    value: 'remarks1'
                },
                {
                    text: this.$t('class.remarks2'),
                    sortable: false,
                    value: 'remarks2'
                },
                {
                    text: '',
                    sortable: false,
                    value: 'action',
                    align: 'right'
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
        // クラス新規作成ボタン押下
        onCreateClassButton() {
            this.$refs.classinformationView.init_model_class()
            this.$refs.classinformationView.showDialog(true)
        },
        // クラス情報を選択
        onSelectClass(aimodel_class) {
            const selected_index = this.selected_aimodel.classes.indexOf(aimodel_class);
            console.log(aimodel_class)
            if (selected_index >= 0) {
                console.log(this.selected_aimodel.classes[selected_index])
                this.$refs.classinformationView.setEditAiModelClass(this.selected_aimodel.classes[selected_index])
                this.$refs.classinformationView.showDialog(true)
            }
        },
        // 一覧のクラス削除ボタン押下
        // click delete class button
        onDeleteClassButton(aimodel_class) {
            self.delete_class = aimodel_class
            this.showDeleteClassDialog = true
            console.log(aimodel_class)
        },
        // クラス削除ダイアログ 了解ボタン押下
        // click ok button
        async deleteClassDialog() {

            try {
                const res = await this.$store.dispatch('deleteAiModelClass', self.delete_class.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.showDeleteClassDialog = false
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(err.request.response)
                this.showDeleteClassDialog = false
                console.log(err);
            }
        },
        // クラス削除ダイアログ 閉じるボタン押下
        // click cancel button
        closeDeleteClassDialog() {
            this.showDeleteClassDialog = false
        },
        // AIモデルクラス更新 完了
        async onSuccessUpdateAiModelClass(res) {
            res = await this.$store.dispatch('reloadSelectedAiModel', this.selected_aimodel.id)
            console.log(res)
        },
        // AIモデルクラス更新 失敗
        onFailedUpdateAiModelClass(err) {
            console.log(err)
        },
        // AIモデルクラス生成 完了
        async onSuccessCreateAiModelClass(res) {
            res = await this.$store.dispatch('reloadSelectedAiModel', this.selected_aimodel.id)
            console.log(res)
        },
        // AIモデルクラス生成 失敗
        onFailedCreateAiModelClass(err) {
            console.log(err)
        },
    }

}

</script>

<style scoped lnag="sass">

</style>
