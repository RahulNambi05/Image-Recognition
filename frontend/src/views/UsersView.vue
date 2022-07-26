<template>
    <v-main class="grey lighten-3">

        <!-- Header -->
        <HeaderView></HeaderView>

        <v-container fluid>
            <v-sheet
                elevation="2"
                min-height="80vh"
                rounded="lg">
                <!--  -->
            </v-sheet>
        </v-container>
    </v-main>
</template>

<script>
import HeaderView from '../components/HeaderView'

export default {
    components: {
        HeaderView,
    },
    data: () => ({
    }),
}
</script>

<style lnag="sass">
</style>
