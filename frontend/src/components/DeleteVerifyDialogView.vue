<template>
    <v-dialog :value="isOpen" max-width="500px" @click:outside="closeDelete">
        <v-card
            elevation="2"
            rounded="lg"
            outlined
        >
            <v-col>
                <v-card-title class="text-h5 mb-4 font-weight-bold grey--text">{{ title }}</v-card-title>
                <v-card-text class="grey--text">{{ message }}</v-card-text>
            </v-col>
            <!-- right justified -->
            <v-card-actions class="pa-4">
            <v-spacer></v-spacer>
            <v-btn color="error" @click="deleteItem"> {{ $t('common.delete') }} </v-btn>
            <v-btn outlined text @click="closeDelete"> {{ $t('common.close') }} </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>

export default {
    name: 'DeleteVerifyDialogView',
    props: ['title', 'message', 'isOpen'],

    methods: {
        deleteItem () {
            // send delete event to parent
            this.$emit('deleteItem');
        },
        closeDelete () {
            // send cancel event to parent
            this.$emit('closeDelete');
        },
    }
}
</script>

<style lnag="sass">

</style>