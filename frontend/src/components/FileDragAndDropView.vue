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
        <v-dialog
            :value="isFileSelected"
            persistent
            :width="dialog_width"
            :height="dialog_height"
            scrollable
            >
            <v-card
                :loading=isPdfPageRendering>
                <v-card-title>
                    {{ $t('common.pdf_preview') }}
                </v-card-title>
                <v-divider></v-divider>
                <v-tabs v-model="tabs" show-arrows>
                    <v-tab
                        v-for="i in pageCount()"
                        :key="i"
                        @click="onTabSelected(i)"
                        >
                        <v-checkbox
                            @click.stop="selectedUsePage(i)"
                        ></v-checkbox>
                        {{ $t('common.page')}} {{ i }}
                    </v-tab>
                </v-tabs>
                <v-card-text>

                <v-tabs-items v-model="tabs">
                    <v-tab-item
                        v-for="i in pageCount()"
                        :key="i"
                        transition="false">
                        <v-container relative>
                            <!-- 選択済み ボタン-->
                            <v-btn v-if="isUsePage(i)"
                                absolute left top
                                color="success"
                                >
                                {{ $t('common.selected') }}
                            </v-btn>
                            <!-- 未選択選択 ボタン-->
                            <v-btn v-else
                                absolute left top
                                color="default"
                                >
                                {{ $t('common.not_selected') }}
                            </v-btn>

                            <v-btn
                                class="mb-8"
                                fab
                                dark
                                absolute right bottom
                                color="primary"
                                @click="onShowFullScreenDialog"
                            >
                                <v-icon dark>
                                    mdi-monitor
                                </v-icon>
                            </v-btn>

                            <canvas class="d-flex justify-center" :id="'canvas-'+i" />

                        </v-container>
                    </v-tab-item>
                </v-tabs-items>

                </v-card-text>

                <v-divider></v-divider>
                <v-card-actions>
                        <v-btn
                            v-show="isPdfSelected"
                            icon
                            @click="onPrevPdfPage"
                            >
                            <v-icon>mdi-chevron-left</v-icon>
                        </v-btn>
                        <div
                            v-show="isPdfSelected"
                            class="move-page-input">
                            <v-text-field :value="pdfPageNumber" @input="onMovePdfPage"></v-text-field>
                        </div>
                        <div v-show="isPdfSelected">
                        / {{ pageCount() }}{{ $t('common.page')}}
                        </div>
                        <v-btn
                            class="mr-4"
                            v-show="isPdfSelected"
                            icon
                            @click="onNextPdfPage">
                            <v-icon>mdi-chevron-right</v-icon>
                            </v-btn>
                        <div v-show="isPdfSelected">
                        {{ $t('pdf.scale')}}
                        </div>
                        <v-btn-toggle
                            v-show="isPdfSelected"
                            class="ml-2"
                            v-model="scale">
                            <v-btn
                                v-for="i in 4"
                                :value="i"
                                :key="i"
                                >
                            ×{{ i }}
                            </v-btn>
                        </v-btn-toggle>
                    <v-spacer></v-spacer>
                    <v-btn
                        :loading="is_loading" 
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
        <!-- フルスクリーン -->
        <v-dialog
            :value="showFullScreen"
            persistent
            fullscreen
            scrollable
            >
            <v-card
                :loading=isFullScreenRendering>
                <v-card-title>
                    {{ $t('common.pdf_preview') }}
                </v-card-title>
                <v-divider></v-divider>
                
                <v-card-text>
                    <div class="d-flex justify-center" id="fullscreen-container" />   
                </v-card-text>

                <v-divider></v-divider>
                <v-card-actions>  
                    <v-spacer></v-spacer>
                    <v-btn
                        @click="onFullScreenPreviewDialogCloseButton()">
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
import Konva from 'konva'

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
            scale: 1,
            is_loading: false,
            dialog_width: 700,
            dialog_height: 600,

            showFullScreen: false,
            isFullScreenRendering: false,
            stage: null,
            layer: null,
            fullscreen_canvas: null,

            isPdfSelected: false,
            canvas_width: 0,
            canvas_height: 0,

            canvas_for_data: null,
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
            this.scale = 1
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
        // ページ数
        pageCount() {
            if (this.isPdfSelected) {
                return this.pdfDoc == null ? 0 : this.pdfDoc.numPages
            } else {
                return 1
            }
        },
        // ファイル読み込み処理
        async readFile() {

            if (this.$Utils.getFileExtension(this.files[0].name) == 'pdf') {
                this.isPdfSelected = true
            } else {
                this.isPdfSelected = false
            }

            const fileData = await this.readFileAsync(this.files[0], this.isPdfSelected)

            if (this.isPdfSelected) {
                this.readPdfFile(fileData)
            } else {
                this.renderImagePage(fileData)
            }
        },
        // ファイル読み込み
        readFileAsync(file, read_as_buffer) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader()
                reader.onload = () => {
                    resolve(reader.result)
                }
                reader.onerror = reject

                if (read_as_buffer)
                    reader.readAsArrayBuffer(file)
                else
                    reader.readAsDataURL(file)
            })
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
        renderImagePage(fileData) {
            const canvas = document.getElementById('canvas-1')
            const context = canvas.getContext('2d')

            if (this.imgDoc == null) {
                this.imgDoc = new Image()

                this.imgDoc.onload = () => {

                    var width = this.imgDoc.width
                    var height = this.imgDoc.height

                    // 画像サイズをダイアログに収まるようにリサイズ
                    if (width > height) {
                        if (width > this.dialog_width) {
                            height = height * (this.dialog_width / width)
                            width = this.dialog_width
                        }
                    } else {
                        if (height > this.dialog_height) {
                            width = width * (this.dialog_height / height)
                            height = this.dialog_height
                        }
                    }

                    canvas.width = width
                    canvas.height = height

                    context.drawImage(this.imgDoc, 0, 0, width, height)
                }
                this.imgDoc.src = fileData
            }

        },
        // PDFページ描画
        renderPdfPage(pageNumber) {

            this.isPdfPageRendering = true

            // PDFの指定ページ番号を取得1
            this.pdfDoc.getPage(pageNumber).then((page) => {

                console.log('Page loaded');

                var viewport = page.getViewport({scale: 1.0});
                var scale = this.dialog_width*0.9 / viewport.width
                viewport = page.getViewport({scale: scale});

                const canvas = document.getElementById('canvas-' + pageNumber)
                const context = canvas.getContext('2d')

                canvas.width = Math.floor(viewport.width);
                canvas.height = Math.floor(viewport.height);

                // Render PDF page into canvas context
                var renderContext = {
                    canvasContext: context,
                    viewport: viewport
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
            if (this.isPdfSelected)
                this.queuePdfRenderPage(this.pdfPageNumber )
        },
        // ファイル選択完了
        // complete file select
        selectedFiles() {
            this.files = [...this.$refs.fileInput.files]
            this.isFileSelected = true
            setTimeout(() => {
                this.readFile()},
                500)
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
        // PDFのページ画像を生成する
        cratePdfPageImage(pageNumber) {

            return new Promise((resolve, reject) => {

                this.pdfDoc.getPage(pageNumber).then((page) => {

                    console.log('Page loaded');

                    var viewport = page.getViewport({scale: parseFloat(this.scale)});

                    this.canvas_for_data = document.createElement('canvas')

                    const context = this.canvas_for_data.getContext('2d')

                    this.canvas_for_data.width = Math.floor(viewport.width);
                    this.canvas_for_data.height = Math.floor(viewport.height);

                    // Render PDF page into canvas context
                    var renderContext = {
                        canvasContext: context,
                        viewport: viewport
                    };

                    var renderTask = page.render(renderContext);

                    renderTask.promise.then(() => {
                        resolve(this.canvas_for_data.toDataURL("image/png"))
                    },
                    (reason) => {
                        // PDF loading error
                        console.error(reason);
                        reject(reason)
                        this.$refs.snackView.showError(this.$t('pdf.invalid_format'))
                    })
                })
            })
            
        },
        // PDFプレビューダイアログ 了解
        async onPdfPreviewDialogOKButton() {

            if (this.use_pages.length == 0) {
                this.$refs.snackView.showError(this.$t('common.please_check_load_page'))
                return
            }

            this.images = []
            this.is_loading = true

            await new Promise(resolve => setTimeout(resolve, 1000));

            for (let i in this.use_pages) {
                var data = null
                // 画像生成
                if (this.isPdfSelected) {
                    data =  await this.cratePdfPageImage(this.use_pages[i])
                } else {
                    const canvas = document.getElementById('canvas-1')
                    data = canvas.toDataURL("image/png")
                }
                
                if (data)
                    this.images.push(data)
            }

            this.is_loading = false
            this.$emit('onSelectedFiles', this.images)
            this.resetValue()
        },
        // PDFプレビューダイアログ 閉じる
        onPdfPreviewDialogCancelButton() {
            // キャンバス初期化
            for (let index=0; index<this.pageCount(); index++) {
                var canvas = document.getElementById('canvas-'+ (index+1))
                if (canvas) {
                    const context = canvas.getContext('2d')
                    context.clearRect(0, 0, canvas.width , canvas.height)  
                }
            }         
            this.files = []
            this.resetValue()
        },
        // フルスクリーンプレビュー表示
        onShowFullScreenDialog() {
            this.showFullScreen = true
            this.isFullScreenRendering = true

            if (this.isPdfSelected) {
                this.renderFullScreenPdf()
            } else {
                setTimeout(() => {this.renderFullScreenImage()}, 500)
            }
        },
        // キャンバスのクリア
        clearFullScreenCanvas() {
            const context = this.fullscreen_canvas.getContext('2d')
            context.clearRect(0, 0, this.fullscreen_canvas.width , this.fullscreen_canvas.height)
            this.layer.batchDraw()
        },
        // フルスクリーンで画像を描画
        renderFullScreenImage() {
            if (this.imgDoc == null) {
                this.isFullScreenRendering = false
                return
            }

            this.initFullScreenStage()
            const context = this.fullscreen_canvas.getContext('2d')
            this.fullscreen_canvas.width = this.imgDoc.width;
            this.fullscreen_canvas.height = this.imgDoc.height;

            context.drawImage(this.imgDoc, 0, 0, this.imgDoc.width, this.imgDoc.height)
            this.layer.batchDraw()

            this.isFullScreenRendering = false
        },
        // フルスクリーンでPDFを描画
        renderFullScreenPdf() {
            // PDFの指定ページ番号を取得1
            this.pdfDoc.getPage(this.pdfPageNumber).then((page) => {

                this.initFullScreenStage()

                console.log('Page loaded');

                var viewport = page.getViewport({scale: 1.0});

                const context = this.fullscreen_canvas.getContext('2d')

                this.fullscreen_canvas.width = Math.floor(viewport.width);
                this.fullscreen_canvas.height = Math.floor(viewport.height);

                // Render PDF page into canvas context
                var renderContext = {
                    canvasContext: context,
                    viewport: viewport
                };

                var renderTask = page.render(renderContext);
                renderTask.promise.then(() => {
                    this.layer.batchDraw() // 再描画
                    this.isFullScreenRendering = false
                    console.log('Page rendered');
                },
                (reason) => {
                    // PDF loading error
                    console.error(reason);
                    this.$refs.snackView.showError(this.$t('pdf.invalid_format'))
                    this.isFullScreenRendering = false
                });
            });
        },
        // フルスクリーンプレビュー閉じる
        onFullScreenPreviewDialogCloseButton() {
            this.clearFullScreenCanvas()
            this.showFullScreen = false         
        },
        // フルスクリーン用のステージ初期化
        initFullScreenStage() {
            if (this.stage) return
            var width = window.innerWidth;
            var height = window.innerHeight;
            this.stage = new Konva.Stage({
                            container: 'fullscreen-container',   // id of container <div>
                            draggable: true,
                            width: width,
                            height: height,
                            })

            this.initZoomEvent()

            // レイヤ生成
            this.layer = new Konva.Layer();

            this.fullscreen_canvas = document.createElement('canvas');
            var image = new Konva.Image({
                image: this.fullscreen_canvas,
                draggable: true,
            });

            this.layer.add(image)

            // ステージにレイヤ追加
            this.stage.add(this.layer)
        },
        // フルスクリーン画面のズーム対応
        initZoomEvent() {
            var scaleBy = 2.01;
            this.stage.on('wheel', (e) => {
                // stop default scrolling
                e.evt.preventDefault();

                var oldScale = this.stage.scaleX();
                var pointer = this.stage.getPointerPosition();

                var mousePointTo = {
                    x: (pointer.x - this.stage.x()) / oldScale,
                    y: (pointer.y - this.stage.y()) / oldScale,
                };

                // how to scale? Zoom in? Or zoom out?
                let direction = e.evt.deltaY > 0 ? -1 : 1;

                // when we zoom on trackpad, e.evt.ctrlKey is true
                // in that case lets revert direction
                if (e.evt.ctrlKey) {
                    direction = -direction;
                }

                var newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;

                this.stage.scale({ x: newScale, y: newScale });

                var newPos = {
                    x: pointer.x - mousePointTo.x * newScale,
                    y: pointer.y - mousePointTo.y * newScale,
                };

                this.stage.position(newPos);
            });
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
