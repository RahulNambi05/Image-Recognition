import Konva from 'konva'
import * as tf from '@tensorflow/tfjs';
import { loadGraphModel } from '@tensorflow/tfjs-converter';

export class AIModelUtil {

    // コンストラクタ
    constructor(aimodel, layer) {
        this.aimodel = aimodel
        this.layer = layer
        this.model = null

        this.image_width = 0
        this.image_height = 0
    }

    // モデル読み込み
    async loadModel() {
        try {
            if (this.model == null) {
                this.model = await loadGraphModel(this.getModelFile());
                console.log('loaded model')
            }
        } catch (err) {
            console.log(err)
        }
    }

    // モデルファイル取得
    getModelFile() {
        var model_files  = this.aimodel.model_files.filter(model_file => model_file.is_active == true)
        if (model_files.length == 1) {
            console.log(model_files[0].weight_file)
            return model_files[0].weight_file
        }
        return null
    }

    // 推論実行
    // image: HTMLimageElement
    async predict(image) {

        // 画像の縦・横
        this.image_width = image.width
        this.image_height = image.height

        // モデル読み込み
        loadGraphModel(this.getModelFile(), {
            onProgress: (fractions) => {
                console.log(fractions)
            },
          }).then(async (model) => {

                this.model = model
                // inputサイズ取得
                let [modelWidth, modelHeight] = this.model.inputs[0].shape.slice(1, 3)

                // tensoflowの形式に変換
                const input = tf.tidy(() => {
                    return tf.image.resizeBilinear(tf.browser.fromPixels(image), [modelWidth, modelHeight])
                    .div(255.0).expandDims(0);
                })

                // 推論実行
                this.model.executeAsync(input).then(res => {
                    this.drawResult(res)
                }) 
            })
    }

    // 認識結果を描画
    drawResult(res) {
        console.log(res)

        // Font options.
        //const font = "16px sans-serif"
        //ctx.font = font
        //ctx.textBaseline = "top"

        const [boxes, scores, classes, valid_detections] = res
        const boxes_data = boxes.dataSync()
        const scores_data = scores.dataSync()
        const classes_data = classes.dataSync()
        const valid_detections_data = valid_detections.dataSync()[0]

        tf.dispose(res)

        var i
        for (i = 0; i < valid_detections_data; ++i) {
            let [x1, y1, x2, y2] = boxes_data.slice(i * 4, (i + 1) * 4)
            x1 *= this.image_width
            x2 *= this.image_width
            y1 *= this.image_height
            y2 *= this.image_height
            const width = x2 - x1
            const height = y2 - y1
            const label = classes_data[i] /*this.model.classes[classes_data[i]]*/
            const score = scores_data[i].toFixed(2)

            // Draw the bounding box.
            //ctx.strokeStyle = "#00FFFF";
            //ctx.lineWidth = 4;
            //ctx.strokeRect(x1, y1, width, height);
            this.drawBoundingBox(x1, y1, width, height, "#00FFFFFF", label, score)

            // Draw the label background.
            //ctx.fillStyle = "#00FFFF";
            //const textWidth = ctx.measureText(label + ":" + score).width;
            //const textHeight = parseInt(font, 10); // base 10
            //ctx.fillRect(x1, y1, textWidth + 4, textHeight + 4);

        }

        /*
        for (i = 0; i < valid_detections_data; ++i){
            let [x1, y1, , ] = boxes_data.slice(i * 4, (i + 1) * 4);
            x1 *= this.image_width;
            y1 *= this.image_height;
            const label = names[classes_data[i]];
            const score = scores_data[i].toFixed(2);

            // Draw the text last to ensure it's on top.
            ctx.fillStyle = "#000000";
            ctx.fillText(label + ":" + score, x1, y1);

        }
        */

        this.addTransformer()
    }

    // バウンディングボックス描画
    drawBoundingBox(x, y, width, height, color, label, score) {
        console.log(label + " " + score)

        var rect = new Konva.Rect({
            name: 'rect',
            x: x,
            y: y,
            width: width,
            height: height,
            stroke: color,
            strokeWidth: 1,
            draggable: true
        })

        // add the shape to the layer
        this.layer.add(rect)
    }

    // トランスフォーマーを追加
    addTransformer() {
        // トランスフォーマー生成
        this.tr = new Konva.Transformer({
            rotateEnabled: false,   // 回転無効
            nodes: [],              // node初期化
            keepRatio: false,       // 縦横比固定無効
        });

        this.layer.add(this.tr)
    }
}