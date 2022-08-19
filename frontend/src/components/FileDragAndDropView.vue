<template>
    <v-container>

        <div
            v-if="!isFileSelected"
            class="drop_area d-flex flex-column"
            @dragover="dragover"
            @dragleave="dragleave"
            @drop="drop"
            :class="{enter: isDragOver}">

            <div>
                {{ $t('common.file_dd_select') }}
            </div>
            <div class="mt-2">
                <v-btn
                    color="primary"
                    @click="onFileSelectButton">
                        {{ $t('common.file_select') }}
                    </v-btn>
                <input
                    style="display: none"
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    ref="fileInput"
                    @change.prevent="selectedFiles" />
            </div>
        </div>

        <!-- PDFプレビューダイアログ -->
        <v-dialog :value="isFileSelected" persistent max-width="620">
            <v-card
                :loading=isPdfPageRendering>
                <v-card-title>
                    {{ $t('common.pdf_preview') }}
                </v-card-title>

                <v-tabs v-model="tabs" show-arrows>
                    <v-tab
                        v-for="i in pdfPageCount()"
                        :key="i"
                        @click="onTabSelected(i)"
                        >
                        {{ $t('common.page')}} {{ i }}
                    </v-tab>
                </v-tabs>

                <v-tabs-items v-model="tabs">
                    <v-tab-item
                        v-for="i in pdfPageCount()"
                        :key="i"
                        transition="false">
                        <v-container relative>
                            <!-- 選択済み ボタン-->
                            <v-btn v-if="isUsePage(i)"
                                absolute left top
                                color="success"
                                @click="selectedUsePage(i)"
                                >
                                <v-icon class="mr-2">mdi-checkbox-marked-outline</v-icon>
                                {{ $t('common.selected') }}
                            </v-btn>
                            <!-- 未選択選択 ボタン-->
                            <v-btn v-else
                                absolute left top
                                color="default"
                                @click="selectedUsePage(i)"
                                >
                                <v-icon class="mr-2">mdi-checkbox-blank-outline</v-icon>
                                {{ $t('common.not_selected') }}
                            </v-btn>

                            <canvas class="d-flex justify-center" :id="'canvas-'+i" />

                        </v-container>
                    </v-tab-item>
                </v-tabs-items>

                <v-divider></v-divider>
                <v-card-actions>
                    <v-btn
                        icon
                        @click="onPrevPdfPage"
                        >
                        <v-icon>mdi-chevron-left</v-icon>
                    </v-btn>
                    <div class="move-page-input">
                        <v-text-field :value="pdfPageNumber" @input="onMovePdfPage"></v-text-field>
                    </div>
                     / {{ pdfPageCount() }}{{ $t('common.page')}}
                    <v-btn
                        icon
                        @click="onNextPdfPage">
                        <v-icon>mdi-chevron-right</v-icon>
                        </v-btn>
                    <v-spacer></v-spacer>
                    <v-btn
                        color="primary"
                        @click="onPdfPreviewDialogOKButton()">
                        {{ $t('common.ok') }}
                    </v-btn>
                    <v-btn
                        @click="onPdfPreviewDialogCancelButton()">
                        {{ $t('common.close') }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <!-- SnackView View -->
        <SnackView ref="snackView"></SnackView>

    </v-container>

</template>

<script>
// PDF.js
// https://mozilla.github.io/pdf.js/examples/

import * as pdfjsLib from "pdfjs-dist/build/pdf";
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@2.15.349/build/pdf.worker.min.js";
import SnackView from './SnackView'

export default {
    components: {
        SnackView,
    },
    data() {
        return {
            isDragOver: false,
            isFileSelected: false,
            use_pages: [],
            files: [],
            images: [],
            pdfDoc: null,
            pdfPageNumber: 1,
            isPdfPageRendering: false,
            pdfPagePending: null,
            imgDoc: null,
            tabs: null,
        }
    },
    methods: {
        resetValue() {
            this.isFileSelected = false
            this.files = []
            this.images = []
            this.pdfDoc = null
            this.pdfPageNumber = 1
            this.isPdfPageRendering = false
            this.pdfPagePending = null
            this.imgDoc = null
            this.tabs = null
            this.use_pages = []
        },
        isUsePage(pageNumber) {
            const index = this.use_pages.findIndex(page => page == pageNumber)
            return index >= 0
        },
        // 読み込みページとして読み込みor削除
        selectedUsePage(pageNumber) {
            const index = this.use_pages.findIndex(page => page == pageNumber)
            if (index >= 0) {
                this.use_pages.splice(index)
                return
            }
            this.use_pages.push(pageNumber)
        },
        // PDFページ数
        pdfPageCount() {
            return this.pdfDoc == null ? 0 : this.pdfDoc.numPages
        },
        // ファイル読み込み処理
        async readFile() {
            const fileData = await this.readFileAsync(this.files[0])

            // TODO ファイルの種類をチェック
            //this.imgDoc
            this.readPdfFile(fileData)
        },
        // PDFファイル読み込み
        readPdfFile(fileData) {
            const loadingTask = pdfjsLib.getDocument({
                    data: fileData,
                    cMapUrl: './node_modules/pdfjs-dist/cmaps/',
                    cMapPacked: true,
                })

            loadingTask.promise.then((pdf) => {
                    this.pdfDoc = pdf
                    this.renderPdfPage(this.pdfPageNumber)

                },
                (reason) => {
                    // PDF loading error
                    console.error(reason);
                    this.$refs.snackView.showError(this.$t('pdf.invalid_format'))
                    this.isFileSelected = false
                })
        },
        // PDFページ描画
        renderPdfPage(pageNumber) {

            this.isPdfPageRendering = true

            // PDFの指定ページ番号を取得1
            this.pdfDoc.getPage(pageNumber).then((page) => {

                console.log('Page loaded');

                var viewport = page.getViewport({scale: 1.0});
                var scale = 600 / viewport.width
                var scaledViewport = page.getViewport({scale: scale});

                const canvas = document.getElementById('canvas-' + pageNumber)
                const context = canvas.getContext('2d')

                canvas.width = Math.floor(scaledViewport.width);
                canvas.height = Math.floor(scaledViewport.height);
                //canvas.style.width = Math.floor(scaledViewport.width) + "px";
                //canvas.style.height =  Math.floor(scaledViewport.height) + "px";

                // Render PDF page into canvas context
                var renderContext = {
                    canvasContext: context,
                    viewport: scaledViewport
                };

                var renderTask = page.render(renderContext);
                renderTask.promise.then(() => {
                    this.isPdfPageRendering = false
                    console.log('Page rendered');

                    if (this.pdfPagePending) {
                        this.renderPdfPage(this.pdfPagePending)
                        this.pdfPagePending = null
                    }
                },
                (reason) => {
                    // PDF loading error
                    console.error(reason);
                    this.$refs.snackView.showError(this.$t('pdf.invalid_format'))
                    this.isPdfPageRendering = false
                });
            });

        },
        // PDFページ次へボタン
        onNextPdfPage() {
            if (this.pdfPageNumber >= this.pdfDoc.numPages) {
                return
            }
            this.pdfPageNumber ++
            this.tabs = this.pdfPageNumber - 1
            this.queuePdfRenderPage(this.pdfPageNumber )
        },
        // PDFページ前へボタン
        onPrevPdfPage() {
            if (this.pdfPageNumber <= 1) {
                return
            }
            this.pdfPageNumber --
            this.tabs = this.pdfPageNumber - 1
            this.queuePdfRenderPage(this.pdfPageNumber )
        },
        // PDFページ番号指定
        onMovePdfPage(newPageNumber) {
            newPageNumber = parseInt(newPageNumber)

            // 数値でない
            if (isNaN(newPageNumber)) {
                return
            }
            // 最大ページ数超え
            if (newPageNumber > this.pdfDoc.numPages) {
                return
            }
            // 最小ページ数より小さい
            if (newPageNumber < 1) {
                return
            }

            this.pdfPageNumber = newPageNumber

            this.tabs = this.pdfPageNumber - 1
            this.queuePdfRenderPage(this.pdfPageNumber )
        },
        // PDFページ描画キュー追加
        queuePdfRenderPage(pageNumber) {
            if (this.isPdfPageRendering) {
                this.pdfPagePending = pageNumber;
            } else {
                this.renderPdfPage(pageNumber);
            }
        },
        // タブ選択
        onTabSelected(tabIndex) {
            this.pdfPageNumber = tabIndex
            this.queuePdfRenderPage(this.pdfPageNumber )
        },
        // ファイル読み込み
        readFileAsync(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader()
                reader.onload = () => {
                    resolve(reader.result)
                }
                reader.onerror = reject
                reader.readAsArrayBuffer(file)
            })
        },
        // ファイル選択完了
        // complete file select
        selectedFiles() {
            this.files = [...this.$refs.fileInput.files]
            this.isFileSelected = true
            this.readFile()
        },
        // ドラッグ開始
        // drag start
        dragover(event) {
            this.isDragOver = true
            event.preventDefault();
        },
        // ドラッグ終了
        // leave drag area
        dragleave(event) {
            this.isDragOver = false
            console.log(event)
        },
        // ファイルドロップ完了
        // drop file
        drop(event) {
            this.isDragOver = false
            event.preventDefault();
            this.$refs.fileInput.files = event.dataTransfer.files;
            this.selectedFiles();
        },
        // ファイル選択ボタン押下
        onFileSelectButton() {
            this.$refs.fileInput.click();
        },
        // PDFプレビューダイアログ 了解
        onPdfPreviewDialogOKButton() {
            this.images = []

            this.use_pages.forEach ( i => {
                const canvas = document.getElementById('canvas-' + i)
                this.images.push(canvas.toDataURL("image/png"))
            })

            this.$emit('onSelectedFiles', this.images)
            this.resetValue()
        },
        // PDFプレビューダイアログ 閉じる
        onPdfPreviewDialogCancelButton() {
            this.files = []
            this.resetValue()
        },
    },
}
</script>

<style scoped lnag="sass">

.drop_area {
    display: flex;
    width: 100%;
    min-height: 80vh;
    justify-content: center;
    align-items: center;
    border: 1px solid gray;
    border-radius: 5px;
}

.enter {
    border: 3px dashed rgb(18, 92, 102);
}

.move-page-input {
    width: 50px;
}

</style>
