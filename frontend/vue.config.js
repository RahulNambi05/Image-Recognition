const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  // npm run buildでアウトプットするディレクトリ
  "outputDir": "../backend/static/frontend",
  // index.htmlの出力先
  "indexPath": "./templates/index.html",
  "publicPath": process.env.NODE_ENV === 'production' ? '/static/frontend/' : '/',
  transpileDependencies: [
    'vuetify'
  ]
})
