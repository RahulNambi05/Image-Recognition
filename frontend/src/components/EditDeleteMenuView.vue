<template>
    <v-menu transition="fade-transition">
      <template v-slot:activator="{ on, attrs }">
        <v-btn
            v-bind="attrs"
            v-on="on"
            icon
        >
            <v-icon small class="mr-2" >
                mdi-dots-horizontal
            </v-icon>
        </v-btn>

        </template>
        <v-list>
            <v-list-item
                v-for="menu, index in menus"
                :key="index"
                link
                @click="clickMenu(index)"
            >
                <v-list-item-icon>
                    <v-icon :color="menu.color" v-text="menu.icon"></v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                    <v-list-item-title v-text="menu.title"></v-list-item-title>
                </v-list-item-content>
            </v-list-item>
        </v-list>
    </v-menu>
</template>

<script>

export default {
    name: 'EditDeleteMenuView',
    data() {
        return {
            menus: [
                { title: this.$t('common.edit'), icon: 'mdi-text-box-edit-outline', color: '' },
                { title: this.$t('common.delete'), icon: 'mdi-delete-outline', color: 'error' }
            ]
        }
    },
    methods: {
        deleteItem() {
            // send delete event to parent
            this.$emit('deleteItem');
        },
        editItem() {
            // send edit event to parent
            this.$emit('editItem');
        },
        clickMenu(index) {
            if (index == 0) {
                this.editItem();
            }
            else {
                this.deleteItem();
            }
        }
    }
}
</script>

<style lnag="sass">

</style>