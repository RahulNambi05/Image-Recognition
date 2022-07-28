<template>
    <v-card
        elevation="2"
        outlined
        height="15rem"
    >
        <v-col class="pb-4">
            <v-card-title class="text-h5 mb-4 font-weight-bold grey--text">{{ title }}</v-card-title>
            <v-card-text class="grey--text">{{ message }}</v-card-text>
        </v-col>
        <!-- right jutified -->
        <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="error" @click="deleteItemConfirm"> {{ $t('common.delete') }} </v-btn>
        <v-btn outlined text @click="closeDelete"> {{ $t('common.close') }} </v-btn>
        </v-card-actions>
    </v-card>
</template>

<script>
export default {
    name: 'DeleteVerifyDialogView',
    props: ['title', 'message'],
    methods: {
        deleteItemConfirm () {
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