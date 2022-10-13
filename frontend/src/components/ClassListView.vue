<template>
    <v-container fluid>

        <div class="d-flex mb-6" flat>
            <!-- 新規作成 -->
            <div class="align-self-center">
                <v-btn
                    color="primary"
                    @click="onCreateClassButton()">
                    <v-icon>
                        mdi-new-box
                    </v-icon>
                    {{ $t('common.create') }}
                </v-btn>
            </div>

            <!-- インポート -->
            <div class="align-self-center ml-2">
                <v-btn color="secondary" @click="onImportClass()">
                    <v-icon>
                        mdi-file-import-outline
                    </v-icon>
                    {{ $t('common.import') }}
                </v-btn>
                <input
                    style="display: none"
                    type="file"
                    accept=".csv,.CSV"
                    ref="fileInput"
                    @change="selectedFiles"
                    @click="(e) => { e.target.value = '' }" />
            </div>
            <!-- エクスポート -->
            <div class="align-self-center ml-2">
                <v-btn color="secondary" @click="onExportClass()">
                    <v-icon>
                        mdi-file-export-outline
                    </v-icon>
                    {{ $t('common.export') }}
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
                :items-per-page="-1"
                :headers="headers"
                :items="selected_aimodel.classes"
                @click:row="onSelectClass">
                <!-- サブクラス sub_class -->
                <template v-slot:[`item.sub_class`]="{ item }">
                    <v-chip
                        v-if="item.sub_class"
                        outlined
                        label
                        color="green"
                        >
                        {{ $t('class.sub_class') }}
                        </v-chip>
                </template>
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
        <!-- importing overlay -->
        <OverlayView :isDisplay="isOverlayView"></OverlayView>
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
                    text: this.$t('class.type'),
                    sortable: false,
                    value: 'sub_class'
                },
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
            importFile: null,
            imporrtData: [],
            isOverlayView: false,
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
        // import class from csv file
        onImportClass() {
            this.$refs.fileInput.click();
        },
        // export class to csv file
        onExportClass() {
            this.isOverlayView = true
            let classes = this.selected_aimodel.classes
            let csvData = []
            let header = ["sub_class", "name", "common_name", "remarks1", "remarks2", "color", "ocr_run", "ocr_pre_rotate"]
            let row =""
            // add header
            header.forEach(function(data, index) {
                row += data
                if(index!=header.length-1) {
                    row += ","
                }
            })
            csvData.push(row)
            // add class data
            for(let i=0;i<classes.length;i++) {
                row = ""
                for(let j=0;j<header.length;j++) {
                    row += classes[i][header[j]]
                    if(j!=header.length-1) {
                        row += ","
                    }
                }
                csvData.push(row)
            }
            console.log(csvData)
            let csvFile;
            let downloadLink;
            csvFile = new Blob([csvData.join("\n")], {type:"text/csv"});

            downloadLink = document.createElement("a");
            downloadLink.download = 'modelClasses.csv';
            downloadLink.href = window.URL.createObjectURL(csvFile);
            downloadLink.style.display = "none";
            document.body.appendChild(downloadLink);
            downloadLink.click();
            this.isOverlayView = false
        },
        async selectedFiles() {
            try {
                this.isOverlayView = true
                this.importFile = this.$refs.fileInput.files[0]
                if (['csv', 'CSV'].indexOf(this.$Utils.getFileExtension(this.importFile.name)) == -1) {
                    throw new Error("import error")
                }
                // read file
                await this.readFile()
                // create data
                await this.$store.dispatch('createAiModelClassBulk', this.importData)
                await this.$store.dispatch('reloadSelectedAiModel', this.selected_aimodel.id)
                await this.$store.dispatch('fetchAiModelClassPair', this.selected_aimodel.id)
                this.$refs.snackView.showSuccess(this.$t('common.success_import'));
            } catch(err) {
                this.$refs.snackView.showError(this.$t('common.failed_import'));
            } finally {
                this.isOverlayView = false
            }
        },
        readFile() {
            return new Promise((resolve, reject) => {
                let reader = new FileReader()
                reader.readAsText(this.importFile)
                let csvData = []
                reader.onload = () => {
                    let lines = reader.result.split("\n")
                    let header = []
                    let dataArr = []
                    for (let i = 0; i < lines.length; i++) {
                        lines[i] = lines[i].trim()
                        dataArr = lines[i].split(",")

                        if (i === 0) {
                            header = dataArr
                            continue
                        }

                        // 空白チェック
                        if (dataArr == "") {
                            continue
                        }

                        let data = {}
                        for (let j = 0; j < dataArr.length; j++) {
                            data[header[j]] = dataArr[j]
                        }
                        data["ai_model"] = this.selected_aimodel.id
                        csvData[i-1] = data
                    }
                    resolve(reader.result)
                }
                reader.onerror = reject
                this.importData = csvData
            })
        }
    }

}

</script>

<style scoped lnag="sass">

</style>
