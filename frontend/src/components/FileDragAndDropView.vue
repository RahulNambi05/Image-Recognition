<template>
    <div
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
                @change="selectedFiles" />
        </div>

    </div>

</template>

<script>

export default {
    components: {
    },
    data() {
        return {
            isDragOver: false,
            files: []
        }
    },
    methods: {
        selectedFiles() {
            this.files = [...this.$refs.fileInput.files];
        },
        dragover(event) {
            this.isDragOver = true
            event.preventDefault();
        },
        dragleave(event) {
            this.isDragOver = false
            console.log(event)
        },
        drop(event) {
            event.preventDefault();
            this.$refs.file.files = event.dataTransfer.files;
            this.selectedFiles();
        },
        onFileSelectButton() {
            this.$refs.fileInput.click();
        }
    }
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

</style>
