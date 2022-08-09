<template>
    <div>
        <!-- ヘッダー header -->
        <HeaderView></HeaderView>
        <!-- メイン main -->
        <v-main>
            <v-container class="px-16" fluid>
                <v-row>
                    <v-col cols="2">
                        <v-sheet min-height="85vh" rounded="lg"  class="pa-2">
                            <v-list>
                                <v-subheader>
                                    <v-row align="center">
                                        AIモデル名
                                        <v-spacer></v-spacer>
                                        <v-btn
                                            icon
                                            @click="onClickAiModelSettingButton">
                                            <v-icon>
                                                mdi-cog
                                            </v-icon>
                                        </v-btn>
                                    </v-row>
                                </v-subheader>
                                <v-divider></v-divider>
                                <v-list-item-group
                                    v-model="selectedItem"
                                    mandatory
                                    color="primary"
                                >
                                    <v-list-item
                                        v-for="(menu, i) in menus"
                                        :key="i"
                                        link>
                                        <v-list-item-icon>
                                            <v-icon v-text="menu.icon"></v-icon>
                                        </v-list-item-icon>
                                        <v-list-item-content>
                                            <v-list-item-title>
                                                {{ menu.text }}
                                            </v-list-item-title>
                                        </v-list-item-content>
                                    </v-list-item>
                                </v-list-item-group>
                            </v-list>
                        </v-sheet>
                    </v-col>

                    <v-col>
                        <v-sheet elevation="2" min-height="85vh" rounded="lg">
                            <v-container class="d-flex justify-center" fluid>
                                <!--  -->
                                <FileDragAndDropView></FileDragAndDropView>
                            </v-container>

                        </v-sheet>
                    </v-col>
                </v-row>
            </v-container>


        </v-main>
    </div>
</template>

<script>
import HeaderView from '../components/HeaderView'
import FileDragAndDropView from '../components/FileDragAndDrop.vue'

export default {
    components: {
        HeaderView,
        FileDragAndDropView,
    },
    data() {
        return {
            aimodes: null,
            menus: [
                { text: this.$t('aimodel.predict'), icon: 'mdi-image-filter-center-focus-weak' },
                { text: this.$t('aimodel.history'), icon: 'mdi-clipboard-text-clock-outline' },
                { text: this.$t('aimodel.annotation'), icon: 'mdi-vector-square' },
                { text: this.$t('aimodel.class'), icon: 'mdi-tag-outline' },
            ],
            selectedItem: 0,
        }
    },
    methods: {
        // AIモデル設定ボタン押下
        // click ai model settting button
        onClickAiModelSettingButton() {

        }
    }
}
</script>

<style lnag="sass">
</style>
