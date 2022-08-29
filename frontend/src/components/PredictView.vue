<template>
    <v-container fluid>
        <v-tabs v-model="tabs" show-arrows>
            <v-tab
                v-for="(image, i) in images"
                :key="i"
                @click="onTabSelected(i)"
                >
                {{ $t('common.page')}} {{ i+1 }}
            </v-tab>
        </v-tabs>
        <div id="container" refs="container"></div>
        <v-btn
            absolute
            right
            top
            :loading="predicting"
            color="primary"
            @click="execute_prediction"
        >
            {{ $t('common.execute_prediction') }}
        </v-btn>

        <v-overlay :value="predicting">
            <v-progress-circular
            indeterminate
            size="64"
            ></v-progress-circular>
        </v-overlay>

    </v-container>
</template>

<script>

// 矩形描画のサンプル
// https://stackoverflow.com/questions/49758261/draw-rectangle-with-mouse-and-fill-with-color-on-mouseup
// https://qiita.com/coa00/items/e1b0154116c362921bdf
// https://konvajs.org/docs/select_and_transform/Rotation_Snaps.html
// https://konvajs.org/docs/sandbox/

import Konva from 'konva'
import * as tf from '@tensorflow/tfjs';
import { loadGraphModel } from '@tensorflow/tfjs-converter';
import { AIModelUtil } from '../helper/aimodelutil'

export default {

    components: {
    },
    data() {
        return {
            tabs: 0,
            stage: {},
            layer: {},
            tr: {},
            image_url: 'http://127.0.0.1:8000/media/ai_models/780883b1-2fe7-4ed6-9726-f4b2a512a8a1/annotations/fa06a103290a429ba3c4b05fb6a6a8e3.jpg',
            model: null, // モデルファイル
            model_url: 'https://storage.googleapis.com/tfjs-models/savedmodel/mobilenet_v2_1.0_224/model.json',
            targetImage: {},
            predicting: false,
            images: [],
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
                draggable: true,
                })

            this.initClickEvent()
            this.initZoomEvent()

            // レイヤ生成
            this.layer = new Konva.Layer();

            // ステージにレイヤ追加
            this.stage.add(this.layer)
        },
        // イメージ設定
        setImages(images){
            this.images = images
            // 図面イメージ描画
            this.drawImage(0)
        },
        initClickEvent() {
            // ステージクリック
            this.stage.on('click tap', (e) => {

                // ステージのクリックで矩形の選択解除
                if (e.target === this.stage || e.target.hasName('image')) {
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

        },
        // ステージzoom設定
        initZoomEvent() {
            var scaleBy = 2.01;
            this.stage.on('wheel', (e) => {
                // stop default scrolling
                e.evt.preventDefault();

                var oldScale = this.stage.scaleX();
                var pointer = this.stage.getPointerPosition();

                var mousePointTo = {
                    x: (pointer.x - this.stage.x()) / oldScale,
                    y: (pointer.y - this.stage.y()) / oldScale,
                };

                // how to scale? Zoom in? Or zoom out?
                let direction = e.evt.deltaY > 0 ? -1 : 1;

                // when we zoom on trackpad, e.evt.ctrlKey is true
                // in that case lets revert direction
                if (e.evt.ctrlKey) {
                    direction = -direction;
                }

                var newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;

                this.stage.scale({ x: newScale, y: newScale });

                var newPos = {
                    x: pointer.x - mousePointTo.x * newScale,
                    y: pointer.y - mousePointTo.y * newScale,
                };

                this.stage.position(newPos);
            });
        },
        // タブ選択
        onTabSelected(i) {
            this.layer.removeChildren()
            this.drawImage(i)
        },
        // 図面イメージ描画
        drawImage(i) {
            this.targetImage = new Image();
            this.targetImage.crossOrigin = 'anonymous'

            this.targetImage.onload = () => {
                var backgroundImage = new Konva.Image({
                    name: 'image',
                    x: this.stage.width() / 2 - 250,
                    y: this.stage.height() / 2 - 250,
                    //width: 500,
                    //height: 500,
                    image: this.targetImage,
                });
                this.layer.add(backgroundImage);
            }

            // this.targetImage.src = this.image_url;
            this.targetImage.src = this.images[i]
        },
        // バウンディングボックス描画
        // draw tareget image
        drawBoundingBox() {
            // For test
            this.test_bbx()

            // トランスフォーマー生成
            this.tr = new Konva.Transformer({
                rotateEnabled: false,   // 回転無効
                nodes: [],              // node初期化
                keepRatio: false,       // 縦横比固定無効
            });

            this.layer.add(this.tr);
        },
        // 推論実行
        // execute prediction
        async execute_prediction() {
            this.predicting = true

            var mu = new AIModelUtil()
            mu.predict()

            try {
                if (this.model == null) {
                    this.model = await loadGraphModel(this.model_url);
                }
                const zeros = tf.zeros([1, 224, 224, 3]);
                const res = this.model.execute(zeros/*tf.browser.fromPixels(this.targetImage)*/);

                this.drawBoundingBox()
                console.log(res)
            } catch (err) {
                console.log(err)
            } finally {
                this.predicting = false
            }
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
