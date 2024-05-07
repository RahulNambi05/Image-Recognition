<template>
    <v-container fluid>

        <!-- タブアイテム tab items-->
        <v-tabs v-model="tabs">
            <v-tab key="0">
                <v-icon>mdi-tag-outline</v-icon>{{ $t('aimodel.class') }}
            </v-tab>
            <v-tab key="1">
                <v-icon>mdi-tag-multiple</v-icon>{{ $t('class.pair') }}
            </v-tab>
        </v-tabs>

        <v-tabs-items v-model="tabs">

            <!-- クラス一覧 -->
            <v-tab-item key="0" transition="false">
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
                                ref="classFileInput"
                                @change="selectedClassFile"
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
                        <!-- タブアイテム tab items-->
                        <v-tabs v-model="class_tabs">
                            <v-tab key="0">
                                <v-icon>mdi-checkbox-marked-outline</v-icon>{{ $t('class.learned_class') }}
                            </v-tab>
                            <v-tab key="1">
                                <v-icon>mdi-checkbox-blank-outline</v-icon>{{ $t('class.not_learned_class') }}
                            </v-tab>
                        </v-tabs>

                        <v-card-title>
                            <v-spacer></v-spacer>
                            <v-text-field v-model="class_search" append-icon="mdi-magnify" :label="$t('common.search')">
                            </v-text-field>
                        </v-card-title>
                        <v-data-table
                            style="cursor: pointer"
                            item-key="id"
                            :loading="is_loading"
                            :loading-text="$t('common.please_wait_now_loading')"
                            :search="class_search"
                            single-line
                            hide-details
                            hide-default-footer
                            :items-per-page="-1"
                            :headers="class_headers"
                            :items="selected_classes"
                            @click:row="onSelectClass">

                            <!-- サムネイル thumbnail -->
                            <template v-slot:[`item.thumbnail`]="{ item }">
                                <v-avatar
                                    v-if="item.thumbnail!=null"
                                    class="ma-3" size="40">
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
                </v-container>
            </v-tab-item>

            <!-- クラスペア一覧 -->
            <v-tab-item key="1" transition="false">
                <v-container fluid>

                    <div class="d-flex mb-6" flat>
                        <!-- 新規作成 -->
                        <div class="align-self-center">
                            <v-btn
                                color="primary"
                                @click="onCreateClassPairButton()">
                                <v-icon>
                                    mdi-new-box
                                </v-icon>
                                {{ $t('common.create') }}
                            </v-btn>
                        </div>

                        <!-- インポート -->
                        <div class="align-self-center ml-2">
                            <v-btn color="secondary" @click="onImportClassPair()">
                                <v-icon>
                                    mdi-file-import-outline
                                </v-icon>
                                {{ $t('common.import') }}
                            </v-btn>
                            <input
                                style="display: none"
                                type="file"
                                accept=".csv,.CSV"
                                ref="classPairFileInput"
                                @change="selectedClassPairFile"
                                @click="(e) => { e.target.value = '' }" />
                        </div>
                        <!-- エクスポート -->
                        <div class="align-self-center ml-2">
                            <v-btn color="secondary" @click="onExportClassPair()">
                                <v-icon>
                                    mdi-file-export-outline
                                </v-icon>
                                {{ $t('common.export') }}
                            </v-btn>
                        </div>
                    </div>

                    <v-card>
                        <v-card-title>
                            <v-spacer></v-spacer>
                            <v-text-field v-model="classpair_search" append-icon="mdi-magnify" :label="$t('common.search')">
                            </v-text-field>
                        </v-card-title>
                        <v-data-table
                            style="cursor: pointer"
                            item-key="id"
                            :loading="is_loading"
                            :loading-text="$t('common.please_wait_now_loading')"
                            single-select
                            hide-default-footer
                            :headers="classpair_headers"
                            :items="classpairs"
                            @click:row="onSelectClassPair"
                            :items-per-page="-1"
                            >
                            <!-- メインクラス色 color -->
                            <template v-slot:[`item.main_class_color`]="{ item }">
                                <v-avatar
                                    size="10"
                                    :color="getClassColorByLabel(item.main_class_name)">
                                </v-avatar>
                            </template>

                            <!-- セットクラス色 color -->
                            <template v-slot:[`item.set_class_color`]="{ item }">
                                <v-avatar
                                    size="10"
                                    :color="getClassColorByLabel(item.set_class_name)">
                                </v-avatar>
                            </template>

                            <!-- アクション action -->
                            <template v-slot:[`item.action`]="{ item }">
                                <v-btn
                                    icon
                                    @click.stop="deleteModelClassPair(item)">
                                    <v-icon color="error">
                                        mdi-delete-outline
                                    </v-icon>
                                </v-btn>
                            </template>

                        </v-data-table>
                    </v-card>

                    <div class="col-12">
                    <v-pagination
                        v-show="classpair_page_count > 1"
                        v-model="classpair_page"
                        :length="classpair_page_count"
                        :total-visible="10"
                        >
                    </v-pagination>
                    </div>
                </v-container>
            </v-tab-item>

        </v-tabs-items>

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

        <!-- class pair delete verify dialog -->
        <DeleteVerifyDialogView
            :title="deleteModelPairClassMessage.title"
            :message="deleteModelPairClassMessage.message"
            :isOpen="showDeleteModelPairClassDialog"
            @deleteItem="deleteModelPairClassDialog"
            @closeDelete="closeDeleteModelPairClassDialog"
            >
        </DeleteVerifyDialogView>

        <!-- クラスペア新規作成・編集画面 -->
        <ClassPairInformationDialogView
            ref="classPairInformationDialogView"
            @onSuccessUpdateAiModelClassPair = "onSuccessUpdateAiModelClassPair"
            >
        </ClassPairInformationDialogView>

        <!-- importing overlay -->
        <OverlayView :isDisplay="isOverlayView"></OverlayView>
    </v-container>
</template>

<script>
import { mapState } from 'vuex'
import SnackView from '../components/SnackView'
import DeleteVerifyDialogView from '../components/DeleteVerifyDialogView'
import ClassInformationDialogView from '../components/ClassInformationView.vue'
import ClassPairInformationDialogView from './ClassPairInformationView'
import { dateTimeString } from '../helper/datetime'

export default {

    components: {
        SnackView,
        DeleteVerifyDialogView,
        ClassInformationDialogView,
        ClassPairInformationDialogView
    },
    computed: {
        ...mapState({
            selected_aimodel: state => state.aimodel.selected_aimodel,
        }),
        classpair_page_count: function() {
            return this.$Utils.calcPageCount(this.classpairs_count);
        },
    },
    data() {
        return {
            tabs: 0,
            is_loading: false,
            importData: [],

            delete_class: {},
            showDeleteClassDialog: false,
            deleteClassMessage: {title: this.$t('class.delete_dialog.title'), message: this.$t('class.delete_dialog.message'),},

            // クラスタブ
            class_tabs: 0,
            selected_classes: [],
            class_search: "",
            class_headers: [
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

            // クラスペア削除
            delete_class_pair: {},
            showDeleteModelPairClassDialog: false,
            deleteModelPairClassMessage: {title: this.$t('class.pair_delete_dialog.title'), message: this.$t('class.pair_delete_dialog.message'),},

            classpair_page: 1,
            classpair_search: "",
            classpairs: [],
            classpairs_count: 0,
            classpair_headers: [
                {
                    text: this.$t('common.color'),
                    sortable: false,
                    value: 'main_class_color'
                },
                {
                    text: this.$t('class.name'),
                    sortable: false,
                    value: 'main_class_name'
                },
                {
                    text: this.$t('common.color'),
                    sortable: false,
                    value: 'set_class_color'
                },
                {
                    text: this.$t('class.pair_name'),
                    sortable: false,
                    value: 'set_class_name'
                },
                {
                    text: this.$t('class.min_distance'),
                    sortable: false,
                    value: 'thresh_min'
                },
                {
                    text: this.$t('class.max_distance'),
                    sortable: false,
                    value: 'thresh_max'
                },
                {
                    text: this.$t('class.remarks'),
                    sortable: false,
                    value: 'remarks'
                },
                {
                    sortable: false,
                    align: 'end',
                    value: 'action'
                },
            ],
        }
    },
    watch: {
        classpair_page: function() {
            this.fetchClassPairs()
        },
        classpair_search: function() {
            this.classpair_page = 1;
            this.fetchClassPairs()
        },
        classpair_page_count: function() {
            if(0 < this.classpair_page_count && this.classpair_page_count < this.classpair_page) {
                this.classpair_page = this.classpair_page_count;
            }
        },
        selected_aimodel: function() {
            // クラス追加・編集時にリストを更新
            this.setClassData()
        },
        class_tabs: function() {
            // 表示タブ切り替え時
            this.setClassData()
        },
    },
    mounted() {
        this.fetchClassPairs()
        this.setClassData()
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
                let res = await this.$store.dispatch('deleteAiModelClass', self.delete_class.id)
                this.updatedClassInformation()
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
            this.updatedClassInformation()
            console.log(res)
        },
        // AIモデルクラス更新 失敗
        onFailedUpdateAiModelClass(err) {
            console.log(err)
        },
        // AIモデルクラス生成 完了
        async onSuccessCreateAiModelClass(res) {
            this.updatedClassInformation()
            console.log(res)
        },
        // AIモデルクラス生成 失敗
        onFailedCreateAiModelClass(err) {
            console.log(err)
        },
        // import class from csv file
        onImportClass() {
            this.$refs.classFileInput.click();
        },
        // export class to csv file
        onExportClass() {
            this.isOverlayView = true
            let classes = this.selected_aimodel.classes
            let csvData = []
            let header = ["name", "common_name", "remarks1", "remarks2", "color", "ocr_run", "ocr_pre_rotate", "learned_class"]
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

            let bom  = new Uint8Array([0xEF, 0xBB, 0xBF]);
            csvFile = new Blob([bom, csvData.join("\n")], {type:"text/csv"});

            downloadLink = document.createElement("a");
            downloadLink.download = 'modelClasses.csv';
            downloadLink.href = window.URL.createObjectURL(csvFile);
            downloadLink.style.display = "none";
            document.body.appendChild(downloadLink);
            downloadLink.click();
            this.isOverlayView = false
        },
        async selectedClassFile() {
            try {
                this.isOverlayView = true
                this.importFile = this.$refs.classFileInput.files[0]
                if (['csv', 'CSV'].indexOf(this.$Utils.getFileExtension(this.importFile.name)) == -1) {
                    throw new Error("import error")
                }
                // read file
                this.importData = []
                await this.readClassFile()
                // create data
                if (this.importData.length != 0) {
                    await this.$store.dispatch('createAiModelClassBulk', this.importData)
                    this.updatedClassInformation()
                }
                this.$refs.snackView.showSuccess(this.$t('common.success_import'));
            } catch(err) {
                this.$refs.snackView.showError(this.$t('common.failed_import'));
            } finally {
                this.isOverlayView = false
            }
        },
        // クラス一覧ファイルの読み込み
        readClassFile() {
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

                        // 同一クラス名が存在する場合はスキップ
                        if (this.isSameClassNameExist(data["name"])) {
                            continue
                        }

                        csvData.push(data)
                    }
                    this.importData = csvData
                    resolve(reader.result)
                }
                reader.onerror = reject
            })
        },
        // 同じクラス名が存在するかチェック
        isSameClassNameExist(class_name) {
            var classObj = this.selected_aimodel.classes.filter(c => c.name == class_name)
            return (classObj.length == 1)
        },
        // クラスペア新規作成ボタン押下
        onCreateClassPairButton() {
            this.$refs.classPairInformationDialogView.init(true)
            this.$refs.classPairInformationDialogView.showDialog(true)
        },
        // クラスペア情報を選択
        onSelectClassPair(class_pair) {
            this.$refs.classPairInformationDialogView.init(true)
            this.$refs.classPairInformationDialogView.setEditAiModelClassPair(class_pair)
            this.$refs.classPairInformationDialogView.showDialog(true)
        },
        // 一覧のクラス削除ボタン押下
        // click delete class button
        deleteModelClassPair(class_pair) {
            this.delete_class_pair = class_pair
            this.showDeleteModelPairClassDialog = true
        },
        // クラス削除ダイアログ 了解ボタン押下
        // click ok button
        async deleteModelPairClassDialog() {

            try {
                let  res = await this.$store.dispatch('deleteAiModelClassPair', this.delete_class_pair.id)
                this.updatedClassInformation()
                this.$refs.snackView.showSuccess(this.$t('common.success_delete'))
                this.showDeleteModelPairClassDialog = false
                console.log(res);
            } catch (err) {
                this.$refs.snackView.showError(err.request.response)
                this.showDeleteModelPairClassDialog = false
                console.log(err);
            }
        },
        // クラスペア削除ダイアログ 閉じるボタン押下
        // click cancel button
        closeDeleteModelPairClassDialog() {
            this.showDeleteModelPairClassDialog = false
        },
        // AIモデルクラスペア更新 完了
        async onSuccessUpdateAiModelClassPair(res) {
            this.$refs.snackView.showSuccess(this.$t('common.success_create'))
            this.updatedClassPairInformation()
            console.log(res)
        },
        // AIモデルクラスペア更新 失敗
        onFailedUpdateAiModelClassPair(err) {
            console.log(err)
        },
        // AIモデルクラスペア生成 完了
        async onSuccessCreateAiModelClassPair(res) {
            this.updatedClassPairInformation()
            console.log(res)
        },
        // AIモデルクラスペア生成 失敗
        onFailedCreateAiModelClassPair(err) {
            console.log(err)
        },
        // import class from csv file
        onImportClassPair() {
            this.$refs.classPairFileInput.click();
        },
        // export class to csv file
        async onExportClassPair() {
            this.isOverlayView = true

            var res = []
            try {
                res = await this.$store.dispatch('fetchAiModelClassPair', { model_id: this.selected_aimodel.id })
            } catch (err) {
                this.$refs.snackView.showError(this.$t('common.failed_export'));
                return
            }

            let classes = res.data.results
            let csvData = []
            let header = ["main_class_name", "set_class_name", "remarks", "thresh_min", "thresh_max"]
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

            let bom  = new Uint8Array([0xEF, 0xBB, 0xBF]);
            csvFile = new Blob([bom, csvData.join("\n")], {type:"text/csv"});

            downloadLink = document.createElement("a");
            downloadLink.download = 'modelClassPairs.csv';
            downloadLink.href = window.URL.createObjectURL(csvFile);
            downloadLink.style.display = "none";
            document.body.appendChild(downloadLink);
            downloadLink.click();
            this.isOverlayView = false
        },
        async selectedClassPairFile() {
            try {
                this.isOverlayView = true
                this.importFile = this.$refs.classPairFileInput.files[0]
                if (['csv', 'CSV'].indexOf(this.$Utils.getFileExtension(this.importFile.name)) == -1) {
                    throw new Error("import error")
                }
                // read file
                this.importData = []
                await this.readClassPairFile()
                // create data
                if (this.importData.length != 0) {
                    await this.$store.dispatch('createAiModelClassPairBulk', this.importData)
                    this.updatedClassInformation()
                }
                this.$refs.snackView.showSuccess(this.$t('common.success_import'));
            } catch(err) {
                if (typeof err.msg != "undefined") {
                    this.$refs.snackView.showError(err.msg);
                } else {
                    this.$refs.snackView.showError(this.$t('common.failed_import'));
                }

            } finally {
                this.isOverlayView = false
            }
        },
        // クラスペアファイルの読み込み
        readClassPairFile() {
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
                        var main_class_name = ""
                        var set_class_name = ""

                        for (let j = 0; j < dataArr.length; j++) {
                            // メインクラス
                            // IDフィールドに置き換える
                            if (header[j] == "main_class_name") {
                                main_class_name = dataArr[j]
                                const cls_id = this.getAiModelClassIdByName(main_class_name)
                                if (cls_id == null) {
                                    reject({ msg: "Line:" + i + " [" + dataArr[j] + "] " + this.$t('class.error.no_exist_class_name')})
                                } else {
                                    data["main_class"] = cls_id
                                }
                            }
                            // サブクラス
                            // IDフィールドに置き換える
                            if (header[j] == "set_class_name") {
                                set_class_name = dataArr[j]
                                const cls_id = this.getAiModelClassIdByName(set_class_name)
                                if (cls_id == null) {
                                    reject({ msg: "Line:" + i + " [" + dataArr[j] + "] " + this.$t('class.error.no_exist_class_name')})
                                } else {
                                    data["set_class"] = cls_id
                                }
                            } else {
                                data[header[j]] = dataArr[j]
                            }

                        }

                        // 同じクラスペアが存在する場合はスキップ
                        if (this.isSameClassPairExist(main_class_name, set_class_name)) {
                            continue
                        }

                        csvData.push(data)
                    }
                    this.importData = csvData
                    resolve(reader.result)
                }
                reader.onerror = reject

            })
        },
        // 同じクラスペアが存在するかチェック
        isSameClassPairExist(main_class_name, set_class_name) {
            var pairs = this.$store.state.aimodel.classpairs.results.filter(classpair => {
                return classpair.main_class_name == main_class_name && classpair.set_class_name == set_class_name
                })
            return (pairs.length == 1)
        },
        // モデルクラスのIDを取得する
        getAiModelClassIdByName(class_name) {
            var classObj = this.selected_aimodel.classes.find(cls => {return cls.name == class_name})
            if (typeof classObj !== "undefined") {
                return classObj.id
            } else {
                return null
            }
        },
        // AIモデルクラス
        async fetchClassPairs() {
            this.is_loading = true
            try {
                const res = await this.$store.dispatch('fetchAiModelClassPairPerPageNoStore', {
                    model_id: this.selected_aimodel.id,
                    page: this.classpair_page,
                    search: this.classpair_search
                })

                this.classpairs = res.results
                this.classpairs_count = res.count

                console.log(res);

            } catch (err) {
                console.log(err);
            } finally {
                this.is_loading = false
            }
        },

        async updatedClassPairInformation() {
            this.fetchClassPairs()
            this.$store.dispatch('fetchAiModelClassPair', { model_id: this.selected_aimodel.id })
        },

        async updatedClassInformation() {
            await this.$store.dispatch('fetchAiModels')
            await this.$store.dispatch('reloadSelectedAiModel', this.selected_aimodel.id)
            this.fetchClassPairs()
            this.$emit('updatedAiModelClass');

            this.$store.dispatch('fetchAiModelClassPair', { model_id: this.selected_aimodel.id })
        },
        // クラス色
        getClassColorByLabel(label) {
            var classObj = this.selected_aimodel.classes.filter(c => c.name == label)

            if (classObj.length == 1) {
                return classObj[0].color
            } else {
                return "#FFFFFFFF"
            }
        },
        // 表示するクラス（学習済み・未学習）を切り替える
        setClassData() {
            if (this.class_tabs == 0) {
                this.selected_classes = this.$Utils.selectClass(this.selected_aimodel.classes, true)
            } else {
                this.selected_classes = this.$Utils.selectClass(this.selected_aimodel.classes, false)
            }
        },

    }

}

</script>

<style scoped lnag="sass">

</style>
