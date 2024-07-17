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
                        <v-icon>
                            mdi-file-outline
                        </v-icon>
                        {{ $t('common.file_select') }}
                    </v-btn>

                <input
                    style="display: none"
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    multiple="multiple"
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
                    {{ $t('common.file_preview') }}
                    <v-spacer></v-spacer>
                    <!-- 全選択・解除ボタン -->
                    <v-card-actions v-show="isShowAllSelectButton()">
                        <v-btn
                            color="primary"
                            @click="onAllSelect()">
                            {{ $t('common.all_select') }}
                        </v-btn>
                        <v-btn
                            @click="onAllRelease()">
                            {{ $t('common.all_release') }}
                        </v-btn>
                    </v-card-actions>
                </v-card-title>
                <v-divider></v-divider>
                <v-tabs v-model="tabs" show-arrows>
                    <v-tab
                        v-for="i in pageCount()"
                        :key="i"
                        @click="onTabSelected(i)"
                        >
                        <v-checkbox
                            :input-value="isUsePage(i)"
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
                            icon
                            @click="onPrevPage"
                            >
                            <v-icon>mdi-chevron-left</v-icon>
                        </v-btn>
                        <div
                            class="move-page-input">
                            <v-text-field :value="currentPageNumber" @input="onMovePage"></v-text-field>
                        </div>
                        <div v-show="isPdfSelected">
                        / {{ pageCount() }}{{ $t('common.page')}}
                        </div>
                        <v-btn
                            class="mr-4"
                            icon
                            @click="onNextPage">
                            <v-icon>mdi-chevron-right</v-icon>
                            </v-btn>
                        <div v-show="isPdfSelected">
                        {{ $t('file.scale')}}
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
                    {{ $t('common.file_preview') }}
                </v-card-title>
                <v-divider></v-divider>

                <v-card-text>
                    <div class="d-flex justify-center" id="fullscreen_container" ref="fullscreen_container" />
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
            pdfDoc: null,
            currentPageNumber: 1,
            isPdfPageRendering: false,
            pdfPagePending: null,
            imgDocs: [],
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
            this.pdfDoc = null
            this.currentPageNumber = 1 // 開始番号：1
            this.isPdfPageRendering = false
            this.pdfPagePending = null
            this.imgDocs = []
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
                this.use_pages.splice(index, 1)
                return
            }
            this.use_pages.push(pageNumber)
        },
        // ページ数
        pageCount() {
            if (this.isPdfSelected) {
                return this.pdfDoc == null ? 0 : this.pdfDoc.numPages
            } else {
                return this.imgDocs.length
            }
        },
        // ファイル読み込み処理
        async readFile() {
            // PDFデータ読み込み
            if (this.isPdfSelected) {
                const fileData = await this.readFileAsync(this.files[0], this.isPdfSelected)
                this.readPdfFile(fileData)
            }
            // 画像読み込み
            else {
                for (let index=0; index<this.files.length; index++) {
                    const fileData = await this.readFileAsync(this.files[index], this.isPdfSelected)
                    this.imgDocs.push(fileData)
                }
                this.renderImagePage(this.currentPageNumber)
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
                    this.renderPdfPage(this.currentPageNumber)
                },
                (reason) => {
                    // PDF loading error
                    console.error(reason);
                    this.$refs.snackView.showError(this.$t('file.invalid_format'))
                    this.isFileSelected = false
                })
        },
        // 画像を描画
        renderImagePage(pageNumber) {

            var img = new Image()

            img.onload = () => {

                var width = img.width
                var height = img.height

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

                const canvas = document.getElementById('canvas-' + pageNumber.toString())
                const context = canvas.getContext('2d')

                canvas.width = width
                canvas.height = height

                context.drawImage(img, 0, 0, width, height)
            }
            img.src = this.imgDocs[pageNumber-1]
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
                    this.$refs.snackView.showError(this.$t('file.invalid_format'))
                    this.isPdfPageRendering = false
                });
            });

        },
        // ページ次へボタン
        onNextPage() {
            if (this.currentPageNumber >= this.pageCount()) {
                return
            }
            this.currentPageNumber ++
            this.tabs = this.currentPageNumber - 1
            this.queueRenderPage(this.currentPageNumber )
        },
        // ページ前へボタン
        onPrevPage() {
            if (this.currentPageNumber <= 1) {
                return
            }
            this.currentPageNumber --
            this.tabs = this.currentPageNumber - 1
            this.queueRenderPage(this.currentPageNumber )
        },
        // ページ番号指定
        onMovePage(newPageNumber) {
            newPageNumber = parseInt(newPageNumber)

            // 数値でない
            if (isNaN(newPageNumber)) {
                return
            }
            // 最大ページ数超え
            if (newPageNumber > this.pageCount()) {
                return
            }
            // 最小ページ数より小さい
            if (newPageNumber < 1) {
                return
            }

            this.currentPageNumber = newPageNumber

            this.tabs = this.currentPageNumber - 1
            this.queueRenderPage(this.currentPageNumber )
        },
        // ページ描画キュー追加
        queueRenderPage(pageNumber) {
            // PDF描画
            if (this.isPdfSelected) {
                if (this.isPdfPageRendering) {
                    this.pdfPagePending = pageNumber;
                } else {
                    this.renderPdfPage(pageNumber);
                }
            }
            // 画像描画
            else {
                this.renderImagePage(pageNumber)
            }
        },
        // タブ選択
        onTabSelected(tabIndex) {
            this.currentPageNumber = tabIndex
            this.queueRenderPage(this.currentPageNumber )
        },
        // ファイル選択完了
        // complete file select
        selectedFiles() {
            this.files = [...this.$refs.fileInput.files]

            // 選択された画像をチェック
            // PDFの場合、1ファイル
            // 画像の場合は複数の選択が可能
            // PDFと画像の同時選択はNG

            var pdf_count = 0
            var img_count = 0

            // 選択されたファイルの画像、PDFの数をチェック
            this.files.forEach(file => {
                if (this.$Utils.getFileExtension(file.name) == 'pdf') {
                    pdf_count ++
                } else {
                    img_count++
                }
            })

            if (pdf_count >= 1 && img_count >= 1) {
                // 画像とPDFが同時に選択されている場合はエラー
                this.$refs.snackView.showError(this.$t('file.please_select_images_or_pdf'))
                return
            } else if (pdf_count >= 2) {
                // 複数のPDFファイルが選択された場合はエラー
                this.$refs.snackView.showError(this.$t('file.please_select_one_pdf'))
                return
            }

            if (pdf_count>=1) {
                this.isPdfSelected = true
            } else {
                this.isPdfSelected = false
            }

            this.isFileSelected = true

            // ファイル読み込み
            setTimeout(() => {
                this.readFile()

                // 画像1ファイルが選択された場合、チェックを入れる
                if (pdf_count == 0 && img_count == 1) {
                    this.use_pages.push(1)
                }

             },500)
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
        // Pページ画像を生成する
        cratePageImage(pageNumber) {

            return new Promise((resolve, reject) => {

                var img = new Image()

                img.onload = () => {
                    var width = img.width
                    var height = img.height

                    this.canvas_for_data = document.createElement('canvas')

                    const context = this.canvas_for_data.getContext('2d')

                    this.canvas_for_data.width = width
                    this.canvas_for_data.height = height

                    context.drawImage(img, 0, 0, width, height)

                    resolve(this.canvas_for_data.toDataURL("image/png"))
                }
                img.onerror = (error) => {
                    reject(error)
                }
                img.src = this.imgDocs[pageNumber-1]
            })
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
                        this.$refs.snackView.showError(this.$t('file.invalid_format'))
                    })
                })
            })

        },
        // PDFプレビューダイアログ 了解
        async onPdfPreviewDialogOKButton() {

            if (this.use_pages.length == 0) {
                this.$refs.snackView.showError(this.$t('file.please_check_load_page'))
                return
            }

            // クリック順→ページ番号順にソート
            this.use_pages.sort(function(a, b){
                return a - b
            })

            var images = []
            var file_names = []
            this.is_loading = true

            await new Promise(resolve => setTimeout(resolve, 1000));

            for (let i in this.use_pages) {
                var data = null
                var pageNumber = this.use_pages[i] // 1始まり

                try {
                    if (this.isPdfSelected) {
                        data =  await this.cratePdfPageImage(pageNumber)
                    } else {
                        data =  await this.cratePageImage(pageNumber)
                    }
                } catch(error) {
                    this.$refs.snackView.showError(this.$t('common.failed_to_create_img'))
                }

                if (data) {

                    // PDFの場合、ページ名のあとに○ページを追加
                    var file_name = ""
                    if (this.isPdfSelected) {
                        file_name = this.files[0].name
                        file_names.push(file_name + " " + String(pageNumber) + this.$t('common.page'))
                    } else {
                        file_name = this.files[pageNumber-1].name
                        file_names.push(file_name)
                    }

                    images.push(data)
                }
            }

            this.is_loading = false
            this.$emit('onSelectedFiles', images, file_names)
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
                // ダイアログが表示されDOMが生成されるまで500ms待つ
                setTimeout(() => {this.renderFullScreenImage()},500)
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
            this.initFullScreenStage()

            var img = new Image()

            img.onload = () => {
                var width = img.width
                var height = img.height

                const context = this.fullscreen_canvas.getContext('2d')

                this.fullscreen_canvas.width = width
                this.fullscreen_canvas.height = height

                context.drawImage(img, 0, 0, width, height)

                // ステージの倍率の設定
                this.setStageScale()

                this.layer.batchDraw()

                this.isFullScreenRendering = false
            }
            img.src = this.imgDocs[this.currentPageNumber-1]
        },
        // フルスクリーンでPDFを描画
        renderFullScreenPdf() {
            // PDFの指定ページ番号を取得1
            this.pdfDoc.getPage(this.currentPageNumber).then((page) => {

                this.initFullScreenStage()

                console.log('Page loaded');

                var viewport = page.getViewport({scale: parseFloat(this.scale)});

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

                    // ステージの倍率の設定
                    this.setStageScale()

                    console.log('Page rendered');
                },
                (reason) => {
                    // PDF loading error
                    console.error(reason);
                    this.$refs.snackView.showError(this.$t('file.invalid_format'))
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
            if (this.stage) {
                return
            }

            var width = window.innerWidth;
            var height = window.innerHeight;

            this.stage = new Konva.Stage({
                            container: 'fullscreen_container',   // id of container <div>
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
                draggable: false,
            });

            this.layer.add(image)

            // ステージにレイヤ追加
            this.stage.add(this.layer)
        },
        // ステージのスケール調整
        setStageScale() {

            var img_width = this.fullscreen_canvas.width
            var img_height = this.fullscreen_canvas.height

            var scale = 1.0
            this.stage.scale({ x:scale, y:scale })
            this.stage.position({ x:0, y:0 })

            var containerRect = this.$refs.fullscreen_container.getBoundingClientRect()
            var width = containerRect.width
            var height = containerRect.height

            var scale_x = 1.0
            if (img_width > width) {
                scale_x = parseFloat(width) / img_width
            }
            var scale_y = 1.0
            if (img_height > height) {
                scale_y = parseFloat(height) / img_height
            }

            scale = Math.min(scale_x, scale_y)
            this.stage.scale({ x:scale, y:scale })

            // センタリング
            var offset_x = (width - img_width*scale) / 2.0
            var offset_y = (height - img_height*scale) / 2.0

            this.stage.position({ x:offset_x, y:offset_y })
        },
        // フルスクリーン画面のズーム対応
        initZoomEvent() {
            var scaleBy = 1.1;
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
        // ページ全選択
        onAllSelect() {
            this.use_pages = []
            for (var i=0; i<this.pageCount(); i++) {
                this.use_pages.push(i+1)
            }
        },
        // ページ選択解除
        onAllRelease() {
            this.use_pages = []
        },
        // ページ全選択・解除ボタンの表示
        isShowAllSelectButton()
        {
            return this. isPdfSelected && (1 < this.pageCount())
        }
    },
}
</script>

<style scoped lnag="sass">

.drop_area {
    display: flex;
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
