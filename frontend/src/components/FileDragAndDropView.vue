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

        <!-- render pdf -->
        <canvas v-if="isFileSelected" id="canvas" ref="canvas" />
        <v-btn
            v-if="isFileSelected"
            icon
            absolute
            right
            top
            large
            class="mt-6 mr-16"
            @click="isFileSelected = !isFileSelected">
                <v-icon color="error">
                    mdi-close-circle-outline
                </v-icon>
        </v-btn>
    </v-container>

</template>

<script>
// PDF.js
// https://mozilla.github.io/pdf.js/examples/

import * as pdfjsLib from "pdfjs-dist/build/pdf";
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@2.15.349/build/pdf.worker.min.js";

export default {
    components: {
    },
    data() {
        return {
            isDragOver: false,
            isFileSelected: false,
            files: []
        }
    },
    methods: {
        async getPdf() {
            const fileData = await this.readFileAsync(this.files[0])
            var loadingTask = pdfjsLib.getDocument({data: fileData});

            this.isFileSelected = true

            loadingTask.promise.then(function(pdf) {
                console.log('PDF loaded');



                // Fetch the first page
                var pageNumber = 1;
                pdf.getPage(pageNumber).then(function(page) {
                    console.log('Page loaded');

                    var scale = 1.0;
                    var viewport = page.getViewport({scale: scale});

                    // Prepare canvas using PDF page dimensions
                    var canvas = document.getElementById('canvas');
                    var context = canvas.getContext('2d');
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;

                    // Render PDF page into canvas context
                    var renderContext = {
                        canvasContext: context,
                        viewport: viewport
                    };
                    var renderTask = page.render(renderContext);
                    renderTask.promise.then(function () {
                        console.log('Page rendered');
                    });
                });
            },
            function (reason) {
                // PDF loading error
                console.error(reason);
            });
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
            this.getPdf()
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
        }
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

#canvas {
    display: flex;
    width: 100%;
    min-height: 80vh;
    justify-content: center;
    align-items: center;
}

</style>
