<template>
    <div>
        <slot></slot>
        <v-chip
            x-small
            color="red"
            text-color="white"
        >
        {{ $t('common.required') }}
        </v-chip>
    </div>
</template>
<script>

export default {
    name: 'FieldRequireChipView',

    data () {
        return {
        }
    },
}
</script>