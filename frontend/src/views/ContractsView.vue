<template>
    <div>
        <!-- Header -->
        <HeaderView></HeaderView>

        <v-main class="grey lighten-3">
            <v-container>
                <v-row>
                    <v-col cols="12" sm="10">
                        <v-sheet min-height="70vh" rounded="lg">
                            <!--  -->
                        </v-sheet>
                    </v-col>
                </v-row>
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
