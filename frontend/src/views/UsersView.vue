<template>
    <div>
        <!-- Header -->
        <HeaderView></HeaderView>

        <v-main class="grey lighten-3">
            <v-container>
                <v-sheet
                    elevation="2"
                    min-height="80vh"
                    rounded="lg">
                    <!--  -->
                </v-sheet>
            </v-container>
        </v-main>
    </div>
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
