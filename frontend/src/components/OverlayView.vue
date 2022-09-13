<template>
    <v-overlay :value="isDisplay">
        <v-progress-circular
        indeterminate
        size="64"
        ></v-progress-circular>
    </v-overlay>
</template>

<script>
export default {
    name: 'OverlayView',
    props: ['isDisplay'],

    data () {
        return {
        }
    },
}
</script>