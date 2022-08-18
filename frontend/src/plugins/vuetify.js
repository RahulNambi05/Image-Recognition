import Vue from 'vue';
import Vuetify from 'vuetify/lib/framework';
import ja from 'vuetify/lib/locale/ja'

Vue.use(Vuetify);

function convertStrToBool(str){
    if(typeof str != 'string'){
        return Boolean(str);
    }
    try{
        var obj = JSON.parse(str.toLowerCase());
        return obj == true;
    }catch(e){
        return str != '';
    }
}

export default new Vuetify({
    lang: {
        locales: { ja },
        current: 'ja',
    },

    theme: {
        dark: convertStrToBool(localStorage.getItem("theme")),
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
