<template>
    <v-container fluid>
        <div id="container" refs="container"></div>
    </v-container>
</template>

<script>

// 矩形描画のサンプル
// https://stackoverflow.com/questions/49758261/draw-rectangle-with-mouse-and-fill-with-color-on-mouseup
// https://qiita.com/coa00/items/e1b0154116c362921bdf
// https://konvajs.org/docs/select_and_transform/Rotation_Snaps.html
import Konva from 'konva'

export default {

    components: {
    },
    data() {
        return {
            stage: {},
            layer: {},
            tr: {}
        }
    },
    mounted() {
        this.init()
    },
    methods: {
        // キャンバス初期化
        init() {
            // ステージ生成
            var width = window.innerWidth;
            var height = window.innerHeight;
            this.stage = new Konva.Stage({
                container: 'container',   // id of container <div>
                width: width * 0.7,
                height: height,
                })

            // ステージクリック
            this.stage.on('click tap', (e) => {

                // ステージのクリックで矩形の選択解除
                if (e.target === this.stage) {
                    this.tr.nodes([]);
                    return;
                }

                // バウンディングボックスが選択されていなければ処理終了
                if (!e.target.hasName('rect')) {
                    return;
                }

                const isSelected = this.tr.nodes().indexOf(e.target) >= 0;

                // 未選択であれば選択
                if (!isSelected) {
                    this.tr.nodes([e.target]);
                } else if (isSelected) {
                    // コピー生成
                    const nodes = this.tr.nodes().slice();
                    // 選択されたものを削除
                    nodes.splice(nodes.indexOf(e.target), 1);
                    this.tr.nodes(nodes);
                }
            });

            // レイヤ生成
            this.layer = new Konva.Layer();

            // ステージにレイヤ追加
            this.stage.add(this.layer)


            this.test_bbx()

            // トランスフォーマー生成
            this.tr = new Konva.Transformer({
                rotateEnabled: false    // 回転無効
            });

            this.tr.nodes([]);
            this.layer.add(this.tr);

        },
        // テスト用BBX
        test_bbx() {
            for (let i=0; i<10; i++) {
                // create our shape
                var rect = new Konva.Rect({
                    name: 'rect',
                    x: this.stage.width() * Math.random(),
                    y: this.stage.height() * Math.random(),
                    width: 100,
                    height: 50,
                    stroke: 'red',
                    strokeWidth: 1,
                    draggable: true
                })

                // add the shape to the layer
                this.layer.add(rect)
            }

        }
    }

}

</script>

<style scoped lnag="sass">

#container {
    background-color: white;
}

</style>
