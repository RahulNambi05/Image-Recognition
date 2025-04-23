<template>
    <v-dialog :value="isOpen" max-width="500px" @click:outside="closeFileName">
        <v-card
            elevation="2"
            rounded="lg"
            outlined
        >
            <v-card-title class="text-h7 font-weight-bold">{{ title }}</v-card-title>
            <v-card-text>{{ $t('common.enter_file_name') }}</v-card-text>
            <v-row no-gutters class="ma-3">
                <v-col cols="10">
                    <v-text-field
                        :label="$t('common.file_name')"
                        :placeholder="$t('common.file_name')"
                        :rules="[rules.forbidden_character]"
                        outlined
                        v-model="file_name"
                    ></v-text-field>
                </v-col>
                <v-col class="pa-4">{{ extension }}</v-col>
            </v-row>
            <v-divider></v-divider>
            <!-- right justified -->
            <v-card-actions class="pa-4">
            <v-spacer></v-spacer>
            <v-btn color="primary" :disabled="!ok_button_state" @click="enterFileName"> {{ $t('common.ok') }} </v-btn>
            <v-btn @click="closeFileName"> {{ $t('common.close') }} </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script>

export default {
    name: 'InputFileNameDialogView',
    props: ['isOpen', 'title', 'extension'],
    data() {
        return {
            ok_button_state: false,
            file_name: "",
            forbidden_character_regex: new RegExp(this.$t('common.forbidden_characters'), 'g'),
            rules: {
                forbidden_character: value => {
                    return this.forbiddenCharacterExist(value) || this.$t('common.forbidden_characters_error')
                }
            },
        }
    },
    watchc: {
        file_name: function() {
            // 入力ファイル名のチェック
        },
    },
    methods: {
        enterFileName() {
            // send enter event to parent
            this.$emit('enterFileName', true, this.file_name);
        },
        closeFileName() {
            // send cancel event to parent
            this.$emit('enterFileName', false, "");
        },
        forbiddenCharacterExist(str) {
            if (str == "") {
                this.ok_button_state = false
                return true
            }
            let res = str.search(this.forbidden_character_regex)
            if (res == -1) {
                this.ok_button_state = true
                return true
            } else {
                this.ok_button_state = false
                return false
            }
        },
    }
}
</script>

<style lnag="sass">

</style>