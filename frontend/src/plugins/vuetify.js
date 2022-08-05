import Vue from 'vue';
import Vuetify from 'vuetify/lib/framework';
import ja from 'vuetify/lib/locale/ja'

Vue.use(Vuetify);

export default new Vuetify({
    lang: {
        locales: { ja },
        current: 'ja',
    },

    theme: {
        dark: localStorage.getItem("theme"),
        options: {
          customProperties: true,
        },
        themes: {

          light: {
            background: '#eeeeee',
          },
          dark: {
            background: '#222222',
          },

        },
      },

});
