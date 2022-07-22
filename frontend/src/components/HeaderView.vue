<template>
    <div>
        <v-app-bar app color="white" flat>
            <v-container class="py-0 fill-height">
                <v-avatar class="mr-10" color="grey darken-1" size="32"></v-avatar>

                <v-btn v-for="link in links" :key="link.text" :to="link.path" text large>
                    {{ link.text }}
                </v-btn>

                <v-spacer></v-spacer>
                <v-btn text>
                    中島太郎
                </v-btn>
            </v-container>
        </v-app-bar>
    </div>
</template>

<script>
export default {
    components: {
    },
    data: () => ({
        links: [
            { text: 'AIモデル', path: '/aimodels' },
            { text: '利用者', path: '/users' },
            { text: '契約', path: '/contracts' },
        ],
    }),
}
</script>
