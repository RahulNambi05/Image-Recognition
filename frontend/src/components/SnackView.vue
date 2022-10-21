<template>
    <v-snackbar
        v-model="show"
        :color="color"
        :timeout="timeout"
        top
        >
        <div class="d-flex justify-space-between">
            <div class="align-self-center" style="white-space:pre;">
                {{ message }}
            </div>
            <v-btn
                icon
                @click="show = false">
                <v-icon>
                    mdi-close
                </v-icon>
            </v-btn>
        </div>

    </v-snackbar>

</template>

<script>
export default {
    data() {
        return {
            show: false,
            message: '',
            timeout: 2000,
            color: 'error'
        }
    },
    methods: {
        showError(message) {
            this.show = true
            this.color = 'error'
            this.message = message
        },
        showInfo(message) {
            this.show = true
            this.color = 'info'
            this.message = message
        },
        showSuccess(message) {
            this.show = true
            this.color = 'success'
            this.message = message
        }
    }
}


</script>