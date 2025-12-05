import Vue from 'vue'
import store from '../store'
import Konva from 'konva'
import _ from "lodash"
import * as tf from '@tensorflow/tfjs';
import { loadGraphModel } from '@tensorflow/tfjs-converter';
import { createWorker } from 'tesseract.js';
import utils from "./utils";

export class AIModelUtil {

    // type of prediction label
    // 0: class.name, 1: class.common_name
    DISPLAY_LABEL_TYPE = 1

    /**
     *
     * @param {Object} aimodel AIモデル
     * @param {Object} building 物件
     * @param {Stage} stage Konva Stageオブジェクト
     * @param {Layer} layer Konva Layerオブジェクト
     */
    constructor(aimodel, building, stage, layer) {

        this.aimodel = aimodel          // AIモデルDBオブジェクト
        this.building = building        // 物件DBオブジェクト
        this.stage = stage              // Konvaステージ
        this.layer = layer              // Konvaレイヤー
        this.tf_model = null            // TensorFlow.jsモデルオブジェクト

        this.image_width = 0            // 入力画像 横幅
        this.image_height = 0           // 入力画像 高さ

        this.image = null               // 処理対象画像
        this.images = []                // 分割したイメージ
        this.col_pts = []               // 分割時 X軸方向座標
        this.row_pts = []               // 分割時 Y軸方向座標

        this.predictions = {}           // 推論結果
        this.annotations = null           // アノテーション情報
        this.preds_to_merge = {}        // 認識結果をマージ用に分割画像毎に保持

        this.thresh_score_min = 0       // 推論表示しきい値（最小）
        this.thresh_score_max = 0       // 推論表示しきい値（最大）
        this.predicted_count = 0        // バウンディングボックスの数

        this.is_new_bbox_drawing = false// 描画中バウンディングボックスかどうかのフラグ
        this.drawing_bbox = null        // 描画中バウンディングボックス
        this.drawing_x = 0              // 描画中バウンディングボックス X座標
        this.drawing_y = 0              // 描画中バウンディングボックス Y座標

        this.predictingRect = null      // 推論実行中矩形
        this.selectionRect = null       // 選択範囲矩形

        this.showProgressFunc = null    // プログレス表示関数（componentに実態）
        this.updateBBoxRestAPIFunc = null // バウンディングボックスの更新API
        this.updateMenuItemFunc = null  // メニュー更新
        this.addMoveUndoFunc = null         // UNDOデータの登録関数
        this.is_show_label = true       // ラベルの表示・非表示フラグ
        this.is_show_pair = false       // クラスペア表示フラグ
        this.is_show_ocr_label = false  // OCRラベルの表示・非表示フラグ

        this.deleted_bbox_pos = {}      // 削除されたバウンディングボックスの座標

        this.undo = {}                  // UNDOデータ
        this.redo = {}                  // REDOデータ

        this.NO_CLASS_LABEL = '---'

        this.UNDO_CREATE = 0    // 新規追加UNDO
        this.UNDO_DELETE = 1    // 削除UNDO
        this.UNDO_UPDATE = 2    // 更新UNDO
        this.UNDO_MOVE = 3      // 移動UNOD

        this.oldBBoxInfo = {}

        this.selectedBboxes = []    // 範囲選択されているバウンディングボックス

        this.process_stop = false   // 推論中止フラグ
    }

    /**
     * 推論 or アノテーションモードのチェック
     */
    isPredictionMode() {
        return this.predictions != null && this.annotations == null ? true : false
    }

    /**
     * モデルファイル取得
     * @returns ウェイトファイルのパス
     */
    getModelFile() {
        var model_files  = this.aimodel.model_files.filter(model_file => model_file.is_active == true)
        if (model_files.length == 1) {
            console.log(model_files[0].weight_file)
            return model_files[0].weight_file
        }
        return null
    }

    /**
     * overlapの割合でラップさせた場合の座標の基準位置を取得
     * @param {Int} size 画像幅or高さ
     * @param {Int} split_size 分割長さ
     * @param {Float} overlap  オーバーラップ割合
     * @returns 分割基準となる座標配列
     */
    start_overlap_points(size, split_size=416, overlap=0.15) {
        var points = [0]
        const stride = parseInt(split_size * (1 - overlap))
        var counter = 1

        var loop = true

        while (loop) {
            var pt = stride * counter
            if ((pt + split_size) >= size) {
                points.push(pt)
                loop = false
            } else {
                points.push(pt)
            }

            counter++
        }

        return points
    }

    /**
     * モデルの設定により画像をタイル状に分割する
     * @param {HTMLImageElement} image HTML画像要素
     */
    async tilingImage(image) {

        this.images = []

        // モデルの画像タイル処理が有効
        if (this.aimodel.image_tiling) {
            const tile_width = this.aimodel.tile_width
            const tile_height = this.aimodel.tile_height
            const tile_overlap_ratio = this.aimodel.tile_overlap_ratio

            // 画像の縦・横
            this.image_width = tile_width
            this.image_height = tile_height

            // 画像をオーバーラップさせて座標を取得
            this.col_pts = this.start_overlap_points(image.width, tile_width, tile_overlap_ratio)
            this.row_pts = this.start_overlap_points(image.height, tile_height, tile_overlap_ratio)

            const canvas = document.createElement('canvas')
            canvas.width = tile_width
            canvas.height = tile_height
            const ctx = canvas.getContext('2d')

            // 分割処理実行
            for (var i=0; i<this.row_pts.length; i++) {
                var y = this.row_pts[i]

                for (var j=0; j<this.col_pts.length; j++) {
                    var x = this.col_pts[j]

                    ctx.clearRect(0, 0, tile_width, tile_height)
                    ctx.drawImage(image, x, y, tile_width, tile_height, 0, 0, tile_width, tile_height)

                    try {
                        var tiled_image = await new Promise((resolve, reject) => {
                            var img = new Image();
                            img.crossOrigin = 'anonymous'

                            img.onload = () => {
                                resolve(img)
                            }
                            img.onerror = (err) => {
                                reject(err)
                            }

                            img.src = canvas.toDataURL("image/png")
                        })
                        this.images.push(tiled_image)
                    }
                    catch(err) {
                        console.log(err)
                    }
                }
            }
        } else {
            // 画像の縦・横
            this.image_width = image.width
            this.image_height = image.height

            this.col_pts = [0]
            this.row_pts = [0]

            this.images.push(image)
        }
    }

    /**
     * 推論実行
     * @param {Int} page タブ
     * @param {node} selectionRect 選択領域矩形
     * @param {HTMLImageElement} image HTML画像要素
     */
    async predict(page, selectionRect, image) {

        // 範囲選択情報
        this.selectionRect = selectionRect
        var selected_rect = null
        if (this.selectionRect) {
            selected_rect = {
                x: this.selectionRect.getAttr('x'),
                y: this.selectionRect.getAttr('y'),
                width: this.selectionRect.getAttr('width'),
                height: this.selectionRect.getAttr('height')
            }
        }

        // 既存のバウンディングボックスを全削除
        this.deleteBboxes(page, selected_rect)

        // モデル読み込み
        if (this.tf_model == null) {
            this.tf_model = await loadGraphModel(this.getModelFile(), {
                                    onProgress: (fractions) => {
                                        console.log(fractions)
                                    },
                                })
        }

        let [modelWidth, modelHeight] = this.tf_model.inputs[0].shape.slice(1, 3)

        // 画像をタイル状に分割する
        await this.tilingImage(image)

        // 選択された範囲までX軸方向をオフセットする距離を計算
        var offsetIndex = 0
        if (this.selectionRect) {
            for (var i=0; i<this.col_pts.length; i++) {
                if (this.col_pts[i] < selected_rect.x && selected_rect.x < this.col_pts[i] + this.aimodel.tile_width) {
                    offsetIndex = i
                    break
                }
            }
        }

        // イメージ数分、推論を実行
        // タイリング処理が有効の場合、その分繰り返し推論を実行
        for (let index=0; index<this.images.length; ) {

            // 推論中止フラグのチェック
            if (this.process_stop) {
                this.process_stop = false
                break
            }

            // 処理中のインデックス
            var x_index = index % this.col_pts.length
            var y_index = Math.floor(index/this.col_pts.length)

            // 先頭列をスキップする
            if (x_index == 0) {
                index = index + offsetIndex

                x_index = index % this.col_pts.length
                y_index = Math.floor(index/this.col_pts.length)
            }

            var rect = {
                x: this.col_pts[x_index],
                y: this.row_pts[y_index],
                width: this.image_width,
                height: this.image_height
            }

            var tmp_image = this.images[index]

            // tensoflowの形式に変換
            const input = tf.tidy(() => {
                return tf.image.resizeBilinear(tf.browser.fromPixels(tmp_image), [modelWidth, modelHeight])
                .div(255.0).expandDims(0);
            })

            // 処理中の領域を描画する
            if (this.predictingRect == null && this.aimodel.image_tiling) {
                this.predictingRect = new Konva.Rect({
                    fill: 'rgba(255,165,0,0.6)',
                    width: this.image_width,
                    height: this.image_height,
                    visible: false,
                })
                this.layer.add(this.predictingRect)
            }

            // 選択した範囲とタイル画像の重なりチェック
            if (this.predictingRect && this.aimodel.image_tiling) {

                var ret = this.isIntersectionSelectionArea(rect)

                // 選択範囲が分割領域に含まれるかチェック
                if (!ret) {
                    ret = this.isSelectionAreaIncludedIn(rect)
                }

                if (ret) {
                    // 処理領域を表示する
                    var pos = {
                        x: this.col_pts[x_index],
                        y: this.row_pts[y_index],
                    }

                    this.predictingRect.visible(true)
                    this.predictingRect.setAttrs(pos)
                    await new Promise(resolve => setTimeout(resolve, 100));

                } else {
                    this.predictingRect.visible(false);
                    await new Promise(resolve => setTimeout(resolve, 100));

                    if (selected_rect) {
                        // 選択された領域よりも右側に推論領域がいった場合、下の行に移動
                        if (rect.x > selected_rect.x + selected_rect.width) {
                            index = this.col_pts.length * (y_index + 1)
                            continue
                        }
                        // 範囲選択された領域よりも下側にいった場合推論処理を中断する
                        if (rect.y > selected_rect.y + selected_rect.height) {
                            break
                        }
                    }

                    index++
                    continue
                }
            }

            // 推論実行
            var res = await this.tf_model.executeAsync(input)

            // 画像分割時は、処理矩形表示のためプログレスを非表示にする
            // プログレス非表示
            if (this.aimodel.image_tiling) {
                this.showProgressFunc(false)
            }

            // バウンディングボックスの描画
            this.drawResult(res, index, this.col_pts[x_index], this.row_pts[y_index])

            index++
        }

        // しきい値で表示をフィルタ
        this.filterByThreshScore()

        if (this.aimodel.image_tiling) {
            // バウンディングボックスをマージする
            this.mergeBoundingBox()
        }

        // OCR実行
        if (this.aimodel.ocr_run) {
            try {
                await this.runOCR()
            } catch(err) {
                console.log(err)
            }
        }

        // 処理中の領域表示削除
        if (this.predictingRect && this.aimodel.image_tiling) {
            this.predictingRect.destroy()
            this.predictingRect = null
        }
    }

    /**
     * 選択した領域と重なっているかを判定する
     * @param {dict} rect 重なりをチェックする対象矩形
     * @returns true:重なっている、false：重なっていない
     */
    isIntersectionSelectionArea(rect) {
        // 選択領域が無効の場合は常にtrue
        if (this.selectionRect == null) return true

        var selected_rect = {
            x: this.selectionRect.getAttr('x'),
            y: this.selectionRect.getAttr('y'),
            width: this.selectionRect.getAttr('width'),
            height: this.selectionRect.getAttr('height')
        }

        // 範囲選択外の場合は次の矩形へ
        if (!Konva.Util.haveIntersection(selected_rect, rect)) {
            return false
        }

        return true
    }

    /**
     * 矩形が選択した領域に含まれるか
     * @param {dict} rect 矩形包含チェックを行う対象矩形
     * @returns true:含まれる、false：含まれない
     */
     isIncludedInSelectionArea(rect) {

        const lt = {
            x: this.selectionRect.getAttr('x'),
            y: this.selectionRect.getAttr('y')
        }

        const br = {
            x: lt.x + this.selectionRect.getAttr('width'),
            y: lt.y + this.selectionRect.getAttr('height')
        }

        const ret1 = lt.x <= rect.x
        const ret2 = lt.y <= rect.y
        const ret3 = rect.x + rect.width <= br.x
        const ret4 = rect.y + rect.height <= br.y

        return ret1 && ret2 && ret3 && ret4

    }

    /**
     * 選択した領域が分割矩形に含まれるかどうか
     * 小さいエリアで選択した場合
     * @param {dict} rect タイリングした矩形
     * @returns true:含まれる、false：含まれない
     */
    isSelectionAreaIncludedIn(rect) {

        const lt = {
            x: this.selectionRect.getAttr('x'),
            y: this.selectionRect.getAttr('y')
        }

        const br = {
            x: lt.x + this.selectionRect.getAttr('width'),
            y: lt.y + this.selectionRect.getAttr('height')
        }

        const ret1 = rect.x <= lt.x
        const ret2 = rect.y <= lt.y
        const ret3 = br.x <= rect.x + rect.width
        const ret4 = br.y <= rect.y + rect.height

        return ret1 && ret2 && ret3 && ret4
    }

    /**
     * 認識結果を描画する
     * @param {Object} res TensorFlow.js推論結果
     * @param {Int} index 分割画像インデックス
     * @param {Int} offset_x 分割画像位置によるオフセットX座標
     * @param {Int} offset_y 分割画像位置によるオフセットY座標
     */
    drawResult(res, index, offset_x, offset_y) {

        var preds = this.collectBBoxes()

        const [boxes, scores, classes, valid_detections] = res
        const boxes_data = boxes.dataSync()
        const scores_data = scores.dataSync()
        const classes_data = classes.dataSync()
        const valid_detections_data = valid_detections.dataSync()[0]

        tf.dispose(res)

        preds = []
        var i

        for (i = 0; i < valid_detections_data; ++i) {
            let [x1, y1, x2, y2] = boxes_data.slice(i * 4, (i + 1) * 4)
            x1 = x1 * this.image_width + offset_x
            x2 = x2 * this.image_width + offset_x
            y1 = y1 * this.image_height + offset_y
            y2 = y2 * this.image_height + offset_y

            const classInfo = this.getClassInfoByIndex(classes_data[i])

            const width = x2 - x1
            const height = y2 - y1
            const label = classInfo != null ? classInfo.name : classes_data[i]
            const color = classInfo != null ? classInfo.color : "#FF0000FF"
            const score = scores_data[i].toFixed(2)

            // 選択した範囲に含まれない場合は描画しない
            const bbox_rect = {x:x1, y:y1, width:width, height:height}
            if (!this.isIntersectionSelectionArea(bbox_rect) && !this.isIncludedInSelectionArea(bbox_rect)) {
                continue
            }

            // Draw the bounding box.
            this.predicted_count++
            var bbox = this.drawBoundingBox(this.predicted_count, x1, y1, width, height, color, label, score, false/* ドラッグ不可 */, '')
            this.drawLabel(this.predicted_count, x1, y1, color, label, score)

            // 認識結果を保持
            preds.push(bbox)
        }

        // 認識結果をマージ用に保持
        this.preds_to_merge[index] = preds

        // 認識数をカウントアップ
        this.predicted_count = this.getBBoxMaxIndex() + 1
    }

    /**
     * APIで取得した推論を描画する
     * @param {Object} prediction
     */
    drawPrediction(page, prediction=null) {

        if (page in this.predictions) {
            this.drawBoundingBoxes(this.predictions[page].data)
        } else if (prediction) {
            this.predictions[page] = {
                id: prediction.id,
                data: prediction.prediction
            }

            this.drawBoundingBoxes(prediction.prediction)
        }
    }

    /**
     * APIで取得したアノテーションを描画する
     * @param {Object} annotation
     */
    drawAnnotation(page, annotation=null) {

        if (page in this.annotations) {
            this.drawBoundingBoxes(this.annotations[page].data)
        } else if (annotation) {
            this.annotations[page] = {
                id: annotation.id,
                data: annotation.annotation
            }

            this.drawBoundingBoxes(annotation.annotation)
        }
    }
    /**
     * DBから取得したバウンディングボックスを描画する
     * @param {String} id 推論I、アノテーションレコードID
     * @param {Array} bboxes REST APIで取得したBBOX情報
     */
    drawBoundingBoxes(bboxes) {

        for (var index = 0; index < bboxes.length; index++) {

            const label = bboxes[index].label
            const classInfo = this.getClassInfoByLabel(label)

            const x = bboxes[index].x
            const y = bboxes[index].y
            const width = bboxes[index].width
            const height = bboxes[index].height

            const color = classInfo != null ? classInfo.color : "#FF0000FF"

            const score = bboxes[index].score
            const ocr_result = bboxes[index].ocr_result

            const bbox = this.drawBoundingBox(index, x, y, width, height, color, label, score, false, ocr_result)
            this.drawLabel(index, x, y, color, label, score)

            // OCRラベルを生成する
            if ('ocr_result' in bboxes[index]) {
                this.drawOCRLabel(bbox, bboxes[index].ocr_result)
            }
        }

        this.predicted_count = this.getBBoxMaxIndex() + 1

        // しきい値で表示をフィルタ
        this.filterByThreshScore()
    }

    /**
     * ラベルを描画する
     * @param {Int} index バウンディングボックスのインデックス
     * @param {Int} x バウンディングボックスの左上X座標
     * @param {Int} y バウンディングボックスの左上Y座標
     * @param {String} color 色
     * @param {String} label ラベル名
     * @param {String} score 推論確度
     */
    drawLabel(index, x, y, color, label, score) {
        var lbl = new Konva.Label({
            name: 'label',
            x: x,
            y: y-28,
            opacity: 0.6,
            visible: this.isScoreBetweenMinMax(score) && this.is_show_label
            })

        // 表示するラベルを取得
        let display_label = this.getDisplayLabel(label)

        // id
        lbl.setAttrs({
            id: 'label-'+index,
            label: label,
            score: score
        })

        // タグ
        lbl.add(
            new Konva.Tag({
                fill: color,
                lineJoin: 'round',
                shadowColor: 'black',
                shadowBlur: 5,
                shadowOffsetX: 5,
                shadowOffsetY: 5,
                shadowOpacity: 0.5,
            })
            )
        // テキスト
        lbl.add(
            new Konva.Text({
                text: "[" + index + "]" + display_label + ":" + score,
                fontFamily: 'Calibri',
                fontSize: 18,
                padding: 5,
                fill: 'white',
            })
        )

        this.layer.add(lbl)
    }

    /**
     * ラベルの表示・非表示
     * @param {Boolean} show true:表示、false:非表示
     */
     showLabel(show) {
        this.is_show_label = show

        var labels = this.stage.find('.label')
        for (var i=0; i<labels.length; i++) {
            const score = parseFloat(labels[i].getAttr('score'))
            if (show && this.isScoreBetweenMinMax(score)) {
                labels[i].show()
            }
            else {
                labels[i].hide()
            }
        }
    }

    /**
     * クラスペアの表示・非表示
     * @param {Boolean} show true:表示、false:非表示
     */
    showPair(show, classpairs) {
        this.is_show_pair = show

        // 表示されているペア図形を削除
        let pairs = this.stage.find('.pairLine, .pairPt')
        for (let i=0; i<pairs.length; i++) {
            pairs[i].destroy()
        }
        // 非表示
        if (!show) {
            return
        }

        // 表示
        // 選択範囲にあるバウンディングボックスを収集する
        let bboxes = this.collectBBoxes()
        let visible_bboxes = bboxes.filter((bbox) => {
                // 選択範囲と交差または、含まれる
                return bbox.visible
            }
        )
        if (visible_bboxes.length == 0) {
            return
        }

        let main_classes = {}
        let set_classes = {}

        // 集計用にメイン・サブクラスを整備する
        // メインクラス名をキーにするDictionaryを生成し、ペアクラス
        // を管理する
        classpairs.forEach(classPair => {
            // すでにキーがあれば追加
            if (classPair.main_class_name in main_classes) {
                main_classes[classPair.main_class_name].push({
                    set_class_name: classPair.set_class_name,
                    remarks: classPair.remarks,
                    thresh_min: classPair.thresh_min,
                    thresh_max: classPair.thresh_max
                })
            }
            // 新規の場合配列を設定
            else {
                // メインクラスのラベルをキーにペアのクラスを管理
                main_classes[classPair.main_class_name] = [{
                    set_class_name: classPair.set_class_name,
                    remarks: classPair.remarks,
                    thresh_min: classPair.thresh_min,
                    thresh_max: classPair.thresh_max
                }]
            }

            // ペアクラスに設定されてるか
            if (!(classPair.set_class_name in set_classes)) {
                set_classes[classPair.set_class_name] = 1
            }
        })

        // クラスペアの処理
        if (Object.keys(main_classes).length != 0) {

            let class_paired = {}

            // ペアクラス（set_class）とメインクラス（main_class）を分ける
            let set_bboxes = []
            let main_bboxes = []

            visible_bboxes.forEach(bbox => {
                // ペアクラスに設定されている
                if (bbox.label in set_classes) {
                    set_bboxes.push(bbox)
                } else {
                    main_bboxes.push(bbox)
                }
            })

            // set_classesに対して最も近いmain_classを特定する
            for (let i=0; i<set_bboxes.length; i++) {

                // 距離判定用の矩形基準サイズ、矩形の高さ・幅で小さい方を取得
                let rectSize = Math.min(set_bboxes[i].width, set_bboxes[i].height)

                // クラスペアの設定がある
                let thresh_len = Number.MAX_SAFE_INTEGER
                let closest_main_class_index = -1

                for (let j=0; j<main_bboxes.length; j++) {

                    // 2つのバウンディングボックスの最小距離を計算する
                    let len = this.closestLength2p(set_bboxes[i], main_bboxes[j])

                    // しきい値範囲に含まれるか
                    let pair_classes = []
                    if (main_bboxes[j].label in main_classes) {
                        pair_classes = main_classes[main_bboxes[j].label].filter(pair_class => {
                            return pair_class.set_class_name == set_bboxes[i].label && pair_class.thresh_min*rectSize <= len && len <= pair_class.thresh_max*rectSize
                        })
                    }

                    // 最も近いmain_classを特定
                    if (pair_classes.length && len < thresh_len) {
                        closest_main_class_index = j
                        thresh_len = len
                    }
                }

                // ペアが見つかった場合
                if (closest_main_class_index > -1) {
                    if (closest_main_class_index in class_paired) {
                        class_paired[closest_main_class_index].push(set_bboxes[i])
                    } else {
                        class_paired[closest_main_class_index] = [set_bboxes[i]]
                    }

                    // 線分の端点を計算
                    let x1 = main_bboxes[closest_main_class_index].x + main_bboxes[closest_main_class_index].width * 0.5
                    let y1 = main_bboxes[closest_main_class_index].y + main_bboxes[closest_main_class_index].height * 0.5
                    let x2 = set_bboxes[i].x + set_bboxes[i].width * 0.5
                    let y2 = set_bboxes[i].y + set_bboxes[i].height * 0.5

                    // ペア情報図形の作図
                    let circle_label = 'pairPt'
                    let line_label = 'pairLine'
                    let pair_circle_color = '#FFFF00FF'
                    let pair_line_color = '#FFFF00FF'
                    let pair_circle_rad = 3
                    let pair_line_width = 3
                    let circle1 = new Konva.Circle({
                        name: circle_label,
                        x: x1,
                        y: y1,
                        radius: pair_circle_rad,
                        stroke: pair_circle_color,
                        fill: pair_circle_color,
                        visible: true
                    })
                    let circle2 = new Konva.Circle({
                        name: circle_label,
                        x: x2,
                        y: y2,
                        radius: pair_circle_rad,
                        stroke: pair_circle_color,
                        fill: pair_circle_color,
                        visible: true
                    })
                    let pair = new Konva.Line({
                        name: line_label,
                        points: [x1, y1, x2, y2],
                        stroke: pair_line_color,
                        strokeWidth: pair_line_width,
                        lineCap: 'round',
                        visible: true
                    })
                    this.layer.add(circle1, circle2, pair)
                }
            }
        }
    }

    /**
     * バウンディングボックスに関連するラベルを表示する
     * @param {node} bbox バウンディングボックス
     * @param {Boolean} show true：表示、false：非表示
     */
    showBboxLabel(bbox, show) {
        if (bbox == null) return

        var label = this.findLabel(bbox)
        if (label == null) return
        if (show) {
            label.show()
        } else {
            label.hide()
        }
    }

    /**
     * OCRラベルの表示・非表示
     * @param {Boolean} show true:表示、false:非表示
     */
    showOCRLabel(show) {
        this.is_show_ocr_label = show

        var ocr_labels = this.stage.find('.ocr')
        for (var i=0; i<ocr_labels.length; i++) {
            const score = parseFloat(ocr_labels[i].getAttr('score'))
            if (show && this.isScoreBetweenMinMax(score)) {
                ocr_labels[i].show()
            }
            else {
                ocr_labels[i].hide()
            }
        }
    }

    /**
     * OCR結果ラベルを表示する
     * @param {node} bbox OCR対象のバウンディングボックス
     * @param {String} text OCR結果テキスト
     */
    drawOCRLabel(bbox, text) {
        if (text == '') {
            return
        }
        var index = this.getBBoxIndex(bbox)

        var x = bbox.getAttr('x')
        var y = bbox.getAttr('y')
        var score = bbox.getAttr('score')

        var lbl = new Konva.Label({
            name: 'ocr',
            x: x,
            y: y + bbox.height(),
            opacity: 0.6,
            visible: false
            })

        // id
        lbl.setAttrs({
            id: 'ocr-'+index,
            score: score
        })

        // タグ
        lbl.add(
            new Konva.Tag({
                fill: 'blue',
                pointerDirection: 'up',
                pointerWidth: 10,
                pointerHeight: 10,
                lineJoin: 'round',
                shadowColor: 'black',
                shadowBlur: 5,
                shadowOffsetX: 5,
                shadowOffsetY: 5,
                shadowOpacity: 0.5,
            })
            )
        // テキスト
        lbl.add(
            new Konva.Text({
                text: text,
                fontFamily: 'Calibri',
                fontSize: 18,
                padding: 5,
                fill: 'white',
            })
        )

        this.layer.add(lbl)

        // バウンディングボックスのスコアが表示範囲外で
        // あればOCRラベルを非表示
        if (this.aimodel.ocr_run &&
            this.is_show_ocr_label &&
            this.isScoreBetweenMinMax(parseFloat(score))) {
            lbl.show()
        } else {
            lbl.hide()
        }

    }

    /**
     * バウンディングボックスを生成する
     * @param {Int} index 矩形ごとのインデックス
     * @param {Int} x 矩形左上X座標
     * @param {Int} y 矩形左上Y座標
     * @param {Int} width 矩形幅
     * @param {Int} height 矩形高さ
     * @param {String} color 矩形色
     * @param {String} label ラベル
     * @param {String} score 推論確度
     * @param {Boolean} draggable ドラッグ可否
     * @returns 生成したバウンディングボックス矩形
     */
    drawBoundingBox(index, x, y, width, height, color, label, score, draggable=false, ocr_result='') {

        var rect = new Konva.Rect({
            name: 'bbox',
            x: x,
            y: y,
            width: width,
            height: height,
            stroke: color,
            strokeWidth: 1,
            fill: this.colorWithScore(color, score),
            draggable: draggable,
            visible: this.isScoreBetweenMinMax(score)
        })

        // 追加の属性付加
        rect.setAttrs({
            id: 'bbox-'+index,
            label: label,
            score: score,
            edited: false,
            ocr_result: ocr_result,
        })

        rect.on('dragstart', () => {
            this.oldBBoxInfo =  this.getBBoxInfo(rect)
        })

        rect.on('dragmove', () => {
            this.updateLabelPos(rect)
        })

        rect.on('dragend', () => {
            rect.setAttr('edited', true)
            if (this.updateBBoxRestAPIFunc) {
                this.updateBBoxRestAPIFunc()
            }

            // UNDOデータ登録
            this.addMoveUndoFunc(rect)
        });

        // トランスフォーマーでのサイズ変更時
        // width、heightを更新する
        rect.on('transform', () => {
            rect.setAttrs({
              width: Math.max(rect.width() * rect.scaleX(), 5),
              height: Math.max(rect.height() * rect.scaleY(), 5),
              scaleX: 1,
              scaleY: 1,
            })
            this.updateLabelPos(rect)
            rect.setAttr('edited', true)
          })

        rect.setAttr('draggable', draggable)
        // add the shape to the layer
        this.layer.add(rect)

        return rect
    }

    /**
     * バウンディングボックスの複製
     * @param {node} bbox 複製するバウンディングボックス
     * @returns 複製したバウンディングボックス
     */
    duplicateBoundingBox(bbox) {

        var maxIndex = this.getBBoxMaxIndex() + 1
        var info = this.getBBoxInfo(bbox)

        var dupBbox = this.drawBoundingBox(maxIndex, info.x, info.y, info.width, info.height, info.color, info.label, info.score, false, info.ocr_result)
        this.drawLabel(maxIndex, info.x, info.y, info.color, info.label, info.score)
        this.drawOCRLabel(dupBbox, info.ocr_result)

        return dupBbox
    }

    /**
     * 確度を考慮した色を生成
     * @param {String} color HEXカラー
     * @param {float} score 確度
     * @returns 確度を考慮した色（1.0 = 透明）
     */
    colorWithScore(color, score) {
        score = parseFloat(score)
        var rgb = color.substring(0, color.length-2)

        var hex = Number(parseInt(255.0 * (1.0 - score))).toString(16)
        if (hex.length ==1 ) hex = "0" + hex

        return rgb + hex
    }

    /**
     * scoreにより表示・非表示を設定する
     */
    filterByThreshScore() {
        var bboxes = this.layer.getChildren(function(node){
            return node.hasName('bbox');
        });

        for (var index=0; index<bboxes.length; index++) {

            // ラベル
            var label = this.findLabel(bboxes[index])
            var labelOCR = this.findOCRLabel(bboxes[index])

            var score = parseFloat(bboxes[index].getAttr('score'))

            if (this.isScoreBetweenMinMax(score)) {
                bboxes[index].show()
                // ラベルの表示
                if (label != null && this.is_show_label) {
                    label.show()
                    if (labelOCR && this.is_show_ocr_label) {
                        labelOCR.show()
                    }
                }
            } else {
                bboxes[index].hide()
                // ラベルの非表示
                if (label != null) {
                    label.hide()
                    if (labelOCR) labelOCR.hide()
                }
            }
        }
    }

    /**
     * スコアが最大・最小の範囲かチェック
     * @param {Float} score 推論確度
     * @returns true：しきい値範囲内、false：しきい範囲外
     */
    isScoreBetweenMinMax(score) {
        return score >= this.thresh_score_min / 100.0 && score <= this.thresh_score_max / 100.0
    }

    /**
     * 2つのバウンディングボックスをマージする
     * 分割領域にて右方向、下方向とチェック
     */
    mergeBoundingBox() {

        for (var index in this.preds_to_merge) {

            var bbox1 = []
            var bbox2 = []

            var targetIndex = 0
            index = parseInt(index)

            // 処理中のインデックス
            var x_index = index % this.col_pts.length
            var y_index = Math.floor(index/this.col_pts.length)

            // 右分割領域とマージ（右端でない場合に処理）
            targetIndex = parseInt(index) + 1
            if (targetIndex.toString() in this.preds_to_merge && x_index < this.col_pts.length-1) {
                bbox1 = this.preds_to_merge[index.toString()]
                bbox2 = this.preds_to_merge[targetIndex]

                this.mergeBoundingBoxes(bbox1, bbox2)
            }

            // 下分割領域とマージ
            targetIndex = parseInt(index) + this.col_pts.length
            if (targetIndex.toString() in this.preds_to_merge && y_index < this.col_pts.length-1) {
                bbox1 = this.preds_to_merge[index.toString()]
                bbox2 = this.preds_to_merge[targetIndex]

                this.mergeBoundingBoxes(bbox1, bbox2)
            }
        }
    }

    /**
     * 2つのバウンディングボックスをマージする
     * @param {node} bbox1 マージするバウンディングボックス1
     * @param {node} bbox2 マージするバウンディングボックス2
     */
    mergeBoundingBoxes(bbox1, bbox2) {

        var bboxIndex1 = 0
        var bboxIndex2 = 0

        var lt1 = {} // 左上座標1
        var rb1 = {} // 右下座標1
        var lt2 = {} // 左上座標2
        var rb2 = {} // 右下座標2

        for (bboxIndex1=bbox1.length-1; bboxIndex1>=0; bboxIndex1--) {
            lt1 = {
                x: bbox1[bboxIndex1].getAttr('x'),
                y: bbox1[bboxIndex1].getAttr('y'),
            }
            rb1 = {
                x: bbox1[bboxIndex1].getAttr('x') + bbox1[bboxIndex1].getAttr('width'),
                y: bbox1[bboxIndex1].getAttr('y') + bbox1[bboxIndex1].getAttr('height'),
            }

            for (bboxIndex2=bbox2.length-1; bboxIndex2>=0; bboxIndex2--) {
                lt2 = {
                    x: bbox2[bboxIndex2].getAttr('x'),
                    y: bbox2[bboxIndex2].getAttr('y'),
                }
                rb2 = {
                    x: bbox2[bboxIndex2].getAttr('x') + bbox2[bboxIndex2].getAttr('width'),
                    y: bbox2[bboxIndex2].getAttr('y') + bbox2[bboxIndex2].getAttr('height'),
                }

                // 重なっている領域の座標を計算
                var merged_lt = {
                    x: Math.max(lt1.x, lt2.x),
                    y: Math.max(lt1.y, lt2.y)
                }

                var merged_rb = {
                    x: Math.min(rb1.x, rb2.x),
                    y: Math.min(rb1.y, rb2.y)
                }

                // 重なっている場合は、indexの大きい方にマージし
                // indexの小さい方からは削除
                if (merged_lt.x < merged_rb.x && merged_lt.y < merged_rb.y) {

                    var score1 = parseFloat(bbox1[bboxIndex1].getAttr('score'))
                    var score2 = parseFloat(bbox2[bboxIndex2].getAttr('score'))

                    // ラベルが同じ場合マージ
                    if (bbox1[bboxIndex1].getAttr('label') == bbox2[bboxIndex2].getAttr('label')) {
                        let setScore = Math.max(score1, score2)
                        let isShow = this.isScoreBetweenMinMax(setScore) && this.is_show_label
                        bbox2[bboxIndex2].setAttr('score', setScore)
                        // 塗り潰し色を設定
                        if (score1 > score2) {
                            bbox2[bboxIndex2].setAttr('fill', bbox1[bboxIndex1].getAttr('fill'))
                        }
                        bbox2[bboxIndex2].setAttr('x', Math.min(lt1.x, lt2.x))
                        bbox2[bboxIndex2].setAttr('y', Math.min(lt1.y, lt2.y))
                        bbox2[bboxIndex2].setAttr('width', Math.max(rb1.x, rb2.x) - Math.min(lt1.x, lt2.x))
                        bbox2[bboxIndex2].setAttr('height', Math.max(rb1.y, rb2.y) - Math.min(lt1.y, lt2.y))
                        if (isShow) {
                            bbox2[bboxIndex2].show()
                        } else {
                            bbox2[bboxIndex2].hide()
                        }
                        // マージによりバウンディングボックスのサイズが変更されるため
                        // タグの位置を再調整
                        var label = this.findLabel(bbox2[bboxIndex2])
                        if (label != null) {
                            label.setAttr('x', lt1.x)
                            label.setAttr('y', lt1.y - 28)
                            let labelText = label.getChildren(function(node){
                                return node.getClassName() === 'Text'
                            })
                            if (labelText.length === 1) {
                                labelText[0].setAttr('text', labelText[0].getAttr('text').split(":")[0] + ":" + setScore)
                            }
                            if (isShow) {
                                label.show()
                            } else {
                                label.hide()
                            }
                        }

                        this.deleteBbox(bbox1[bboxIndex1])
                        bbox1.splice(bboxIndex1, 1)
                        break
                    }
                    // ラベル名が異なる場合、確度が小さい方を削除
                    else {
                        const iou = this.calcIOU(lt1, rb1, lt2, rb2, merged_lt, merged_rb)
                        if (iou >= 0.4) {
                            if (score1 > score2) {
                                this.deleteBbox(bbox2[bboxIndex2])
                                bbox2.splice(bboxIndex2, 1)
                            } else {
                                this.deleteBbox(bbox1[bboxIndex1])
                                bbox1.splice(bboxIndex1, 1)
                            }
                            break
                        }
                    }
                }
            }
        }
    }

    /**
     * IOUの計算
     * @param {Int} lt1 領域1の左上座標
     * @param {Int} rb1 領域1の右下座標
     * @param {Int} lt2 領域2の左上座標
     * @param {Int} rb2 領域2の右下座標
     * @param {Int} olt 重なっている領域の左上座標
     * @param {Int} orb 重なっている領域の右下座標
     */
    calcIOU(lt1, rb1, lt2, rb2, olt, orb) {
        const area1 = (rb1.x - lt1.x) * (rb1.y - lt1.y)
        const area2 = (rb2.x - lt2.x) * (rb2.y - lt2.y)
        const overlap_area = Math.abs(orb.x - olt.x) * Math.abs(orb.y - olt.y)

        return overlap_area / (area1 + area2 - overlap_area)
    }

    /**
     * bboxを収集する
     * @returns バウンディングボックスの配列
     */
    collectBBoxes() {
        // バウンディングボックスを取得
        var bbox_nodes = this.layer.getChildren(function(node){
            return node.hasName('bbox');
        });

        var bboxes = []
        for (var index=0; index<bbox_nodes.length; index++) {
            bboxes.push({
                x: bbox_nodes[index].getAttr('x'),
                y: bbox_nodes[index].getAttr('y'),
                width: bbox_nodes[index].getAttr('width'),
                height: bbox_nodes[index].getAttr('height'),
                label: bbox_nodes[index].getAttr('label'),
                score: bbox_nodes[index].getAttr('score'),
                ocr_result: bbox_nodes[index].getAttr('ocr_result'),
                edited: bbox_nodes[index].getAttr('edited'),
                visible: bbox_nodes[index].isVisible()
            })
        }

        return bboxes
    }

    /**
     * 推論結果をサーバーに送信する
     * @param {Int} page タブ・ページNo
     * @param {String} file_name ファイル名
     */
    async createPrediction(page, file_name) {

        var preds = this.collectBBoxes()
        //this.predicted_count = this.getBBoxMaxIndex() + 1

        var data = {
            prediction: JSON.stringify(preds),
            ai_model: this.aimodel.id,
            building: this.building.id,
        }

        try {
            var res = null
            // 更新
            if (page in this.predictions) {
                res = await store.dispatch('updatePrediction', {
                    id: this.predictions[page].id,
                    data: data
                })
                this.predictions[page] = {
                    id: this.predictions[page].id,
                    data: preds
                }
            }
            // 新規
            else {
                // 新規の時は画像を設定
                data["file_name"] = file_name,
                data["image"] = this.imageToBlob(this.image, 'image/png')

                res = await store.dispatch('createPrediction', data)
                this.predictions[page] = {
                    id: res.data.id,
                    data: preds
                }
            }

            console.log(res)
        } catch(err) {
            console.log(err)
        }
    }

    /**
     * 図面読込み時に推論データを作成する
     */
    async createInitialPredictionBulk(data) {
        let postData = []
        let initData = {
            prediction: [],
            ai_model: this.aimodel.id,
            building: this.building.id,
        }
        const keys = Object.keys(data);
        keys.map(key => {
            let prediction = _.cloneDeep(initData)
            prediction["file_name"] = key,
            prediction["image"] = this.imageToBlob(data[key], 'image/png')
            postData.push(prediction)
        })
        try {
            let res = null
            res = await store.dispatch('createPredictionBulk', postData)
            res.data.map((data, index) => {
                this.predictions[index] = {
                    id: data.id,
                    data: {}
                }
            })
            console.log(res)
            return res
        } catch(err) {
            console.log(err)
            return err
        }
    }

    /**
     * アノテーションデータを生成しサーバーに送信する
     * 1. 手動で追加されたバウンディングボックスにてデータ生成
     * 2. 削除されたバウンディングボックスの位置でデータ生成
     */
    async createAnnotations(page, file_name) {
        // 画像分割処理有り
        if (this.aimodel.image_tiling) {
            const tile_width = this.aimodel.tile_width
            const tile_height = this.aimodel.tile_height

            //
            // 1. 手動で追加されたバウンディングボックスにてデータ生成
            //

            // 手動で追加されたバウンディングボックス（score=1.0）
            var bboxes = this.layer.getChildren(function(node){
                return node.hasName('bbox') && node.getAttr('edited') == true
            });

            var x = 0
            var y = 0
            var width = 0
            var height = 0

            for (var i=0; i<bboxes.length; i++) {
                x = bboxes[i].x()
                y = bboxes[i].y()
                width = bboxes[i].width()
                height = bboxes[i].height()

                bboxes[i].setAttr('edited', false)

                // 対象位置がクロップする画像中央にくるように計算する
                x = parseInt(Math.max(0, x+width/2 - tile_width/2))
                y = parseInt(Math.max(0, y+height/2 - tile_height/2))

                await this.createCropAnnotation(x, y, tile_width, tile_height, file_name)
            }

            //
            // 2. 削除されたバウンディングボックスの位置でデータ生成
            //

            // 削除されたバウンディングボックスの位置でアノテーションデータを
            // 生成する
            if (page in this.deleted_bbox_pos) {
                for (i=0; i<this.deleted_bbox_pos[page].length; i++) {
                    x = this.deleted_bbox_pos[page][i].x
                    y = this.deleted_bbox_pos[page][i].y
                    width = this.deleted_bbox_pos[page][i].width
                    height = this.deleted_bbox_pos[page][i].height

                    // 対象位置がクロップする画像中央にくるように計算する
                    x = parseInt(Math.max(0, x+width/2 - tile_width/2))
                    y = parseInt(Math.max(0, y+height/2 - tile_height/2))

                    await this.createCropAnnotation(x, y, tile_width, tile_height, file_name)
                }

                // 作成後、初期化
                this.deleted_bbox_pos = {}
            }
        }
        // 画像分割無し
        else {
            await this.createAnnotation(page, file_name)
        }
    }
    /**
     * アノテーションデータをサーバーに送信する
     * @param {Int} page タブ・ページNo
     * @param {String} file_name ファイル名
     */
    async createAnnotation(page, file_name) {

        var annos = this.collectBBoxes()

        var data = {
            annotation: JSON.stringify(annos),
            ai_model: this.aimodel.id,
        }

        try {
            var res = null
            // 更新
            if (page in this.annotations) {
                res = await store.dispatch('updateAnnotation', {
                                    id: this.annotations[page].id,
                                    data: data
                                })
                this.annotations[page] = {
                    id: this.annotations[page].id,
                    data: annos
                }
            }
            // 新規
            else {
                // 新規の時は画像を設定
                data["file_name"] = file_name,
                data["image"] = this.imageToBlob(this.image, 'image/png')

                res = await store.dispatch('createAnnotation', data)
                this.annotations[page] = {
                    id: res.data.id,
                    data: annos
                }
            }

            console.log(res)
        } catch(err) {
            console.log(err)
        }
    }

    /**
     * 特定領域アノテーションデータをサーバーに送信する
     * @param {Int} x クロップ左上X座標
     * @param {Int} y クロップ左上Y座標
     * @param {Int} width クロップ幅
     * @param {Int} height クロップ高さ
     * @param {String} file_name ファイル名
     */
    async createCropAnnotation(x, y, width, height, file_name) {

        // バウンディングボックスを取得
        var bboxes = this.layer.getChildren(function(node){
            return node.hasName('bbox');
        });

        var annos = []
        // 特定領域にて重なっているバウンディングボックスを
        // 抽出する
        for (var index=0; index<bboxes.length; index++) {
            var attr = _.cloneDeep(bboxes[index].getAttrs())

            var left = Math.max(attr.x, x)
            var right = Math.min(attr.x+attr.width, x+width)
            var top = Math.max(attr.y, y)
            var bottom = Math.min(attr.y+attr.height, y+height)

            var crop_width = right - left
            var crop_height = bottom - top

            // 重なっていない
            if (crop_width < 0 || crop_height < 0) {
                continue
            }

            // バウンディングボックスの属性更新
            // x、yを引いてクロップした左上を原点とする
            attr.x = left - x
            attr.y = top - y
            attr.width = crop_width
            attr.height = crop_height

            annos.push({
                x: attr.x,
                y: attr.y,
                width: attr.width,
                height: attr.height,
                label: attr.label,
                score: attr.score,
            })
        }

        var data = {
            file_name: file_name,
            annotation: JSON.stringify(annos),
            ai_model: this.aimodel.id,
            image: this.cropImageToBlob(this.image, x, y, width, height, 'image/png')
        }

        try {
            var res = await store.dispatch('createAnnotation', data)
            console.log(res)
        } catch(err) {
            console.log(err)
        }
    }

    /**
     * HtmlImageElementをBlobに変換
     * @param {HtmlImageElement} img 対象のHTML画像要素
     * @param {String} mime_type mimeタイプ 例）image/jpg
     * @returns
     */
    imageToBlob(img, mime_type) {
        // キャンバス作成
        var canvas = document.createElement('canvas');
        canvas.width  = img.width;
        canvas.height = img.height;

        // 画像描画
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        // Base64
        var base64data = canvas.toDataURL(mime_type)
        var bin = window.atob(base64data.split(",")[1])
        var buffer = new Uint8Array(bin.length)
        for (let i = 0; i < bin.length; i++) {
            buffer[i] = bin.charCodeAt(i);
        }

        return new Blob([buffer.buffer], {type: mime_type})
    }

    /**
     * HtmlImageElementの一部分をBlobに変換
     * @param {HtmlImageElement} img クロップする対象画像HTML要素
     * @param {Int} x クロップ左上X座標
     * @param {Int} y クロップ左上Y座標
     * @param {Int} width クロップ幅
     * @param {Int} height クロップ高さ
     * @param {String} mime_type mimeタイプ 例）image/png
     * @returns クロップしたBlob画像データ
     */
    cropImageToBlob(img, x, y, width, height, mime_type) {
        // キャンバス作成
        var canvas = document.createElement('canvas');
        canvas.width  = width;
        canvas.height = height;

        // 画像描画
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, x, y, width, height, 0, 0, width, height);

        // Base64
        var base64data = canvas.toDataURL(mime_type)
        var bin = window.atob(base64data.split(",")[1])
        var buffer = new Uint8Array(bin.length)
        for (let i = 0; i < bin.length; i++) {
            buffer[i] = bin.charCodeAt(i);
        }

        return new Blob([buffer.buffer], {type: "image/png"})
    }

    /**
     * バウンディングボックスのインデックスを取得する
     * @param {node} bbox バウンディングボックス
     */
    getBBoxIndex(bbox) {

        // バウンディングボックスでない
        if (!bbox.hasName('bbox')) {
            console.log('error find max bbox index')
            return -1
        }

        var ids = bbox.getAttr('id').split('-')

        // 例）bbox-12
        if (ids.length == 2) {
            return parseInt(ids[1])
        } else {
            console.log('error find max bbox index')
            return -1
        }
    }

    /**
     * バウンディングボックスの最大インデックス番号を取得する
     */
    getBBoxMaxIndex() {

        // 生成済みのバウンディングボックスを収集する
        var bboxes = this.layer.getChildren(function(node){
            return node.hasName('bbox');
        });

        // 数値部分の最大値を取得する
        var maxIndex = 0
        bboxes.forEach(bbox => {
            var index = this.getBBoxIndex(bbox)
            if (maxIndex < index) {
                maxIndex = index
            }
        })

        return maxIndex
    }

    /**
     * バウンディングボックスの情報を取得する
     * @param {object} bbox 情報を取得するバウンディングボックス
     * @returns
     */
    getBBoxInfo(bbox) {
        return {
            x: bbox.x(),
            y: bbox.y(),
            width: bbox.width(),
            height: bbox.height(),
            label: bbox.getAttr('label'),
            score: bbox.getAttr('score'),
            color: bbox.getAttr('stroke'),
            ocr_result: bbox.getAttr('ocr_result')
        }
    }

    /**
     * 新規にバウンディングボックス追加（ドラッギング開始時）
     */
    createNewBbox(offset={x: 0, y: 0}) {

        // ステージ上のマウス座標
        var pos = this.stage.getRelativePointerPosition()

        let pos_x = pos.x - offset.x * 0.5
        let pos_y = pos.y - offset.y * 0.5
        this.drawing_x = pos_x
        this.drawing_y = pos_y

        var maxIndex = this.getBBoxMaxIndex()
        if (maxIndex < 0) {
            return
        }

        this.drawing_bbox = this.drawBoundingBox(maxIndex+1, pos_x, pos_y, 0, 0, "#FF0000FF", this.NO_CLASS_LABEL, 1.0, false, '')
        this.drawing_bbox.setAttr('edited', true)

        this.is_new_bbox_drawing = true
    }

    /**
     * 新規バウンディングボックスの描画中
     * @returns 新規バウンディングボックス描画中でなければ処理終了
     */
    drawingNewBbox() {
        if (this.is_new_bbox_drawing == false) {
            return
        }
        // ステージ上のマウス座標
        var pos = this.stage.getRelativePointerPosition()

        this.drawing_bbox.setAttr('x', Math.min(this.drawing_x, pos.x))
        this.drawing_bbox.setAttr('y', Math.min(this.drawing_y, pos.y))
        this.drawing_bbox.setAttr('width', Math.abs(pos.x - this.drawing_x))
        this.drawing_bbox.setAttr('height', Math.abs(pos.y - this.drawing_y))
    }

    /**
     * 新規バウンディングボックスの作成完了
     * @returns 新規に生成されてBBOXオブジェクト
     */
    createdNewBbox() {
        var x = this.drawing_bbox.getAttr('x')
        var y = this.drawing_bbox.getAttr('y')
        var index = this.getBBoxIndex(this.drawing_bbox)

        this.drawLabel(index, x, y, "#FFFFFF00", '', 1.0)

        this.is_new_bbox_drawing = false

        return this.drawing_bbox
    }

    /**
     * ラベルを更新する
     * @param {node} bbox 処理基準のバウンディングボックス
     * @param {String} label クラス名
     * @param {String} color クラス色
     * @returns
     */
    updateBbox(bbox, label, color, score) {

        return new Promise(resolve => {
            bbox.setAttr('label', label)
            bbox.setAttr('stroke', color)
            // 手作業で修正したのでsore=1.0にする
            bbox.setAttr('score', score)
            bbox.setAttr('fill', this.colorWithScore(color, score))
            bbox.setAttr('edited', true)

            var id = this.getBBoxIndex(bbox)

            // 更新するラベル
            var lbl = this.findLabel(bbox)
            this.updateLabel(id, lbl, color, score, label)

            resolve(bbox)
        })
    }

    /**
     * ラベルを更新する
     * @param {node} lbl ラベルオブジェクト
     * @param {String} label ラベル注釈
     * @param {Int} score 確度
     * @param {String} color 色
     * @returns
     */
    updateLabel(id, lbl, color, score, label) {
        if (lbl == null) {
            return
        }

        // 表示するラベルを取得
        let display_label = this.getDisplayLabel(label)

        lbl.removeChildren()

        lbl.setAttrs({
            label: label,
            score: score,
        })

        // タグ
        lbl.add(
            new Konva.Tag({
                fill: color,
                lineJoin: 'round',
                shadowColor: 'black',
                shadowBlur: 5,
                shadowOffsetX: 5,
                shadowOffsetY: 5,
                shadowOpacity: 0.5,
            })
        )

        // テキスト
        lbl.add(
            new Konva.Text({
                text: "[" + id + "]" + display_label + ":" + score,
                fontFamily: 'Calibri',
                fontSize: 18,
                padding: 5,
                fill: 'white',
            })
        )

        this.layer.add(lbl)
    }

    /**
     * 関連するバウンディングボックスを基準に、ラベル、OCRラベル
     * の位置を更新する
     * @param {node} bbox Konva矩形オブジェクト
     */
    updateLabelPos(bbox) {

        // ラベル位置更新
        var label = this.findLabel(bbox)
        if (label) {
            label.x(bbox.x())
            label.y(bbox.y() - 28)
            if (label.visible())
                label.show()
        }

        // OCRラベル位置更新
        label = this.findOCRLabel(bbox)
        if (label) {
            label.x(bbox.x())
            label.y(bbox.y() + bbox.height())

            if (this.is_show_ocr_label) {
                if (label.visible())
                    label.show()
            }
        }
    }

    /**
     * Stage上の全てのバウンディングボックスを削除する
     */
    deleteBboxes(page, rectArea=null) {
        var bboxes = this.layer.getChildren(function(node){
            return node.hasName('bbox');
        });

        // 選択された領域に重なるもののみ削除
        if (rectArea) {
            bboxes.forEach((bbox) => {
                const bbox_rect = {x:bbox.x(), y:bbox.y(), width:bbox.width(), height:bbox.height()}
                if (this.isIntersectionSelectionArea(bbox_rect) || this.isIncludedInSelectionArea(bbox_rect)) {
                    this.deleteBbox(bbox)
                }
            })
        }
        // 全削除（表示されているものだけ）
        else {
            bboxes.forEach((bbox) => {
                if (bbox.isVisible()) {
                    this.addDeletedBboxForAnnotation(page, bbox)
                    this.deleteBbox(bbox)
                }
            })
        }

        this.predicted_count = this.getBBoxMaxIndex() + 1
        this.preds_to_merge = {}
    }

    /**
     * 選択範囲内のバウンディングボックスを削除する
     * @param {Int} page タブ
     * @param {node} selectionRect 選択範囲
     */
    deleteAreaBboxes(page, selectionRect) {
        // 範囲選択情報
        this.selectionRect = selectionRect
        var selected_rect = null
        if (this.selectionRect) {
            selected_rect = {
                x: this.selectionRect.getAttr('x'),
                y: this.selectionRect.getAttr('y'),
                width: this.selectionRect.getAttr('width'),
                height: this.selectionRect.getAttr('height')
            }
        }
        if (this.selectedBboxes.length == 0) {
            this.deleteBboxes(page, selected_rect)
        } else {
            this.selectedBboxes.forEach((bbox) => {
                if (bbox.isVisible()) {
                    this.deleteBbox(bbox)
                }
            })
        }
    }

    /**
     * 選択範囲内のバウンディングボックスを集める
     * @param {node} selectionRect 選択範囲
     * @return {list} 範囲選択内のバウンディングボックス
     */
    collectSelectedBboxes(selectionRect) {
        // 範囲選択情報
        this.selectionRect = selectionRect
        this.selectedBboxes = []
        let bboxes = this.layer.getChildren(function(node) {
            return node.hasName('bbox');
        });
        this.selectedBboxes = bboxes.filter((bbox) => {
            const bbox_rect = {x:bbox.x(), y:bbox.y(), width:bbox.width(), height:bbox.height()}
            return (bbox.isVisible() && (this.isIntersectionSelectionArea(bbox_rect) || this.isIncludedInSelectionArea(bbox_rect)))
        })
        return this.selectedBboxes
    }

    /**
     * アノテーションデータ生成用に削除されたバウンディングボックスを保持
     * @param {node} bbox 削除されたバウンディングボックス
     */
    addDeletedBboxForAnnotation(page, bbox) {
        // 削除されたバウンディングボックスの座標のアノテーション
        // 生成用に保持する
        if (page in this.deleted_bbox_pos) {
            this.deleted_bbox_pos[page].push({x: bbox.x(), y: bbox.y(), width: bbox.width(), height: bbox.height() })
        } else {
            this.deleted_bbox_pos[page] = [{x: bbox.x(), y: bbox.y(), width: bbox.width(), height: bbox.height() }]
        }
    }
    /**
     * バウンディングボックスの削除と関連するタグを削除する
     * @param {node} bbox 削除するKonva矩形node
     */
    deleteBbox(bbox) {

        // 関連するタグの削除
        var label = this.findLabel(bbox)
        if (label != null) {
            label.destroy()
        }

        var labelOCR = this.findOCRLabel(bbox)
        if (labelOCR != null) {
            labelOCR.destroy()
        }

        bbox.destroy()
        this.layer.draw()
    }

    /**
     * バウンディングボックスの描画時に既存のバウンディングボックス
     * のドラッギングを無効にする
     * @param {Boolean} enable true:ドラッグ可能、false：ドラッグ不可
     */
    setBBoxDragable(enable) {
        var bboxes = this.layer.getChildren(function(node){
            return node.hasName('bbox');
        });

        for (var index=0; index<bboxes.length; index++) {
            bboxes[index].setAttr('draggable', enable)
        }
    }

    /**
     * csvエクスポート
     * @param {node} selectionRect 選択領域矩形オブジェクト
     * @param {object} classpairs クラスペア
     */
    exportCSV(selectionRect, classpairs) {
        var csvFile;
        var downloadLink;
        var items = {}
        var main_classes = {}
        var set_classes = {}

        this.selectionRect = selectionRect

        // 集計用にメイン・サブクラスを整備する
        // メインクラス名をキーにするDictionaryを生成し、ペアクラス
        // を管理する
        classpairs.forEach(classPair => {
            // すでにキーがあれば追加
            if (classPair.main_class_name in main_classes) {
                main_classes[classPair.main_class_name].push({
                    set_class_name: classPair.set_class_name,
                    remarks: classPair.remarks,
                    thresh_min: classPair.thresh_min,
                    thresh_max: classPair.thresh_max
                })
            }
            // 新規の場合配列を設定
            else {
                // メインクラスのラベルをキーにペアのクラスを管理
                main_classes[classPair.main_class_name] = [{
                    set_class_name: classPair.set_class_name,
                    remarks: classPair.remarks,
                    thresh_min: classPair.thresh_min,
                    thresh_max: classPair.thresh_max
                }]
            }

            // ペアクラスに設定されてるか
            if (!(classPair.set_class_name in set_classes)) {
                set_classes[classPair.set_class_name] = 1
            }
        })

        // 選択範囲にあるバウンディングボックスを収集する
        var bboxes = this.collectBBoxes()
        var selected_bboxes = bboxes.filter((bbox) => {
                // 選択範囲と交差または、含まれる
                const bbox_rect = {x:bbox.x, y:bbox.y, width:bbox.width, height:bbox.height}
                return (this.isIntersectionSelectionArea(bbox_rect) || this.isIncludedInSelectionArea(bbox_rect)) && bbox.visible
            }
        );
        if (selected_bboxes.length == 0) {
            return false
        }

        // クラスペアの処理
        if (Object.keys(main_classes).length != 0) {

            var class_paired = {}
            var class_none_paired = []

            // ペアクラス（set_class）とメインクラス（main_class）を分ける
            var set_bboxes = []
            var main_bboxes = []

            selected_bboxes.forEach(bbox => {
                // ペアクラスに設定されている
                if (bbox.label in set_classes) {
                    set_bboxes.push(bbox)
                } else {
                    main_bboxes.push(bbox)
                }
            })

            // set_classesに対して最も近いmain_classを特定する
            for (var i=0; i<set_bboxes.length; i++) {

                // 距離判定用の矩形基準サイズ、矩形の高さ・幅で小さい方を取得
                var rectSize = Math.min(set_bboxes[i].width, set_bboxes[i].height)

                // クラスペアの設定がある
                var thresh_len = Number.MAX_SAFE_INTEGER
                var closest_main_class_index = -1

                for (var j=0; j<main_bboxes.length; j++) {

                    // 2つのバウンディングボックスの最小距離を計算する
                    var len = this.closestLength2p(set_bboxes[i], main_bboxes[j])

                    // しきい値範囲に含まれるか
                    var pair_classes = []
                    if (main_bboxes[j].label in main_classes) {
                        pair_classes = main_classes[main_bboxes[j].label].filter(pair_class => {
                            return pair_class.set_class_name == set_bboxes[i].label && pair_class.thresh_min*rectSize <= len && len <= pair_class.thresh_max*rectSize
                        })
                    }

                    // 最も近いmain_classを特定
                    if (pair_classes.length && len < thresh_len) {
                        closest_main_class_index = j
                        thresh_len = len
                    }
                }

                if (closest_main_class_index > -1) {
                    if (closest_main_class_index in class_paired) {
                        class_paired[closest_main_class_index].push(set_bboxes[i])
                    } else {
                        class_paired[closest_main_class_index] = [set_bboxes[i]]
                    }
                }
                // どのmain_classともペアにならなかったもの
                else {
                    class_none_paired.push(set_bboxes[i])
                }
            }

            // ペアになったmain_classとset_class
            for (var key in class_paired) {

                var remarks_pairs = []
                class_paired[key].sort((first, second) => {
                    if (first.label < second.label) return -1
                    if (first.label > second.label) return 1
                    return 0
                })

                var label = main_bboxes[key].label
                var classInfo = this.getClassInfoByLabel(label)

                class_paired[key].forEach(set_class =>{
                    label += "-" + set_class.label
                    var pair_classes = main_classes[main_bboxes[key].label].filter(pair_class => {
                        return pair_class.set_class_name == set_class.label
                    })
                    if (pair_classes.length >= 1) {
                        remarks_pairs.push(pair_classes[0].remarks)
                    }
                })

                this.addNewCSVItem(items, label, classInfo, remarks_pairs.join(" "))
            }

            // ペアにならなかったmain_class
            for (j=0; j<main_bboxes.length; j++) {
                if (!(j in class_paired)) {
                    label = main_bboxes[j].label
                    classInfo = this.getClassInfoByLabel(label)
                    this.addNewCSVItem(items, label, classInfo)
                }
            }

            // ペアにならなかったset_class
            class_none_paired.forEach(set_bbox => {
                var label = set_bbox.label
                var classInfo = this.getClassInfoByLabel(label)
                this.addNewCSVItem(items, label, classInfo)
            })

        }
        // クラスペアの処理無し
        else {
            selected_bboxes.forEach(bbox => {
                var label = bbox.label
                var classInfo = this.getClassInfoByLabel(label)
                this.addNewCSVItem(items, label, classInfo)
            })
        }

        // csvデータ生成
        var csv = []
        for (key in items) {
            csv.push(`${key},${items[key].name},${items[key].remarks1},${items[key].remarks2},${items[key].remarks_pair},${items[key].count}`)
        }
        // ラベル名でソートする
        csv.sort((first, second) => {
            if (first < second) return -1
            if (first > second) return 1
            return 0
        })

        // タイトル
        csv.unshift(Vue.i18n.t('common.export_columns'))

        let bom  = new Uint8Array([0xEF, 0xBB, 0xBF]);
        csvFile = new Blob([bom, csv.join("\n")], {type:"text/csv"});

        downloadLink = document.createElement("a");
        downloadLink.download = 'export.csv';
        downloadLink.href = window.URL.createObjectURL(csvFile);
        downloadLink.style.display = "none";
        document.body.appendChild(downloadLink);
        downloadLink.click();

        return true
    }

    /**
     * @param {node} selectionRect 選択領域矩形オブジェクト
     * @param {object} classpairs クラスペア
     */
    collectBBox(selectionRect, classpairs) {
        let items = {}
        let main_classes = {}
        let set_classes = {}

        this.selectionRect = selectionRect

        // 集計用にメイン・サブクラスを整備する
        // メインクラス名をキーにするDictionaryを生成し、ペアクラス
        // を管理する
        classpairs.forEach(classPair => {
            // すでにキーがあれば追加
            if (classPair.main_class_name in main_classes) {
                main_classes[classPair.main_class_name].push({
                    set_class_name: classPair.set_class_name,
                    remarks: classPair.remarks,
                    thresh_min: classPair.thresh_min,
                    thresh_max: classPair.thresh_max
                })
            }
            // 新規の場合配列を設定
            else {
                // メインクラスのラベルをキーにペアのクラスを管理
                main_classes[classPair.main_class_name] = [{
                    set_class_name: classPair.set_class_name,
                    remarks: classPair.remarks,
                    thresh_min: classPair.thresh_min,
                    thresh_max: classPair.thresh_max
                }]
            }

            // ペアクラスに設定されてるか
            if (!(classPair.set_class_name in set_classes)) {
                set_classes[classPair.set_class_name] = 1
            }
        })

        // 選択範囲にあるバウンディングボックスを収集する
        var bboxes = this.collectBBoxes()
        var selected_bboxes = bboxes.filter((bbox) => {
                // 選択範囲と交差または、含まれる
                const bbox_rect = {x:bbox.x, y:bbox.y, width:bbox.width, height:bbox.height}
                return (this.isIntersectionSelectionArea(bbox_rect) || this.isIncludedInSelectionArea(bbox_rect)) && bbox.visible
            }
        );
        if (selected_bboxes.length == 0) {
            return false
        }

        // クラスペアの処理
        if (Object.keys(main_classes).length != 0) {

            var class_paired = {}
            var class_none_paired = []

            // ペアクラス（set_class）とメインクラス（main_class）を分ける
            var set_bboxes = []
            var main_bboxes = []

            selected_bboxes.forEach(bbox => {
                // ペアクラスに設定されている
                if (bbox.label in set_classes) {
                    set_bboxes.push(bbox)
                } else {
                    main_bboxes.push(bbox)
                }
            })

            // set_classesに対して最も近いmain_classを特定する
            for (var i=0; i<set_bboxes.length; i++) {

                // 距離判定用の矩形基準サイズ、矩形の高さ・幅で小さい方を取得
                var rectSize = Math.min(set_bboxes[i].width, set_bboxes[i].height)

                // クラスペアの設定がある
                var thresh_len = Number.MAX_SAFE_INTEGER
                var closest_main_class_index = -1

                for (var j=0; j<main_bboxes.length; j++) {

                    // 2つのバウンディングボックスの最小距離を計算する
                    var len = this.closestLength2p(set_bboxes[i], main_bboxes[j])

                    // しきい値範囲に含まれるか
                    var pair_classes = []
                    if (main_bboxes[j].label in main_classes) {
                        pair_classes = main_classes[main_bboxes[j].label].filter(pair_class => {
                            return pair_class.set_class_name == set_bboxes[i].label && pair_class.thresh_min*rectSize <= len && len <= pair_class.thresh_max*rectSize
                        })
                    }

                    // 最も近いmain_classを特定
                    if (pair_classes.length && len < thresh_len) {
                        closest_main_class_index = j
                        thresh_len = len
                    }
                }

                if (closest_main_class_index > -1) {
                    if (closest_main_class_index in class_paired) {
                        class_paired[closest_main_class_index].push(set_bboxes[i])
                    } else {
                        class_paired[closest_main_class_index] = [set_bboxes[i]]
                    }
                }
                // どのmain_classともペアにならなかったもの
                else {
                    class_none_paired.push(set_bboxes[i])
                }
            }

            // ペアになったmain_classとset_class
            for (var key in class_paired) {

                var remarks_pairs = []
                class_paired[key].sort((first, second) => {
                    if (first.label < second.label) return -1
                    if (first.label > second.label) return 1
                    return 0
                })

                var label = main_bboxes[key].label
                var classInfo = this.getClassInfoByLabel(label)

                class_paired[key].forEach(set_class =>{
                    label += "-" + set_class.label
                    var pair_classes = main_classes[main_bboxes[key].label].filter(pair_class => {
                        return pair_class.set_class_name == set_class.label
                    })
                    if (pair_classes.length >= 1) {
                        remarks_pairs.push(pair_classes[0].remarks)
                    }
                })

                this.addNewCSVItem(items, label, classInfo, remarks_pairs.join(" "))
            }

            // ペアにならなかったmain_class
            for (j=0; j<main_bboxes.length; j++) {
                if (!(j in class_paired)) {
                    label = main_bboxes[j].label
                    classInfo = this.getClassInfoByLabel(label)
                    this.addNewCSVItem(items, label, classInfo)
                }
            }

            // ペアにならなかったset_class
            class_none_paired.forEach(set_bbox => {
                var label = set_bbox.label
                var classInfo = this.getClassInfoByLabel(label)
                this.addNewCSVItem(items, label, classInfo)
            })

        }
        // クラスペアの処理無し
        else {
            selected_bboxes.forEach(bbox => {
                var label = bbox.label
                var classInfo = this.getClassInfoByLabel(label)
                this.addNewCSVItem(items, label, classInfo)
            })
        }

        return items
    }

    /**
     * Excelエクスポート
     * @param {object} sheets 出力するシートのデータ
     */
    async exportExcel(sheets, file_name) {
        const ExcelJS = require('exceljs');

        // ヘッダー情報
        let headers = Vue.i18n.t('common.export_columns').split(",")
        // Workbookの作成
        const workbook = new ExcelJS.Workbook();
        workbook.model = Object.assign({}, workbook.model, {themes: { theme1: require('./excel-theme')}})
        for (let key in sheets) {
            let worksheet = workbook.getWorksheet(key)
            // Workbookに新しいWorksheetを追加
            workbook.addWorksheet(key)
            // 追加したWorksheetを参照し変数に代入
            worksheet = workbook.getWorksheet(key)
            // 列を定義
            worksheet.columns = [
                { header: headers[0], key: 'class' },
                { header: headers[1], key: 'name' },
                { header: headers[2], key: 'remarks1' },
                { header: headers[3], key: 'remarks2' },
                { header: headers[4], key: 'remarks_pair' },
                { header: headers[5], key: 'count' },
            ]
            let items = sheets[key]
            // キー順にソート
            const sorted_object = Object.keys(items).sort().reduce((object, key) => {
                object[key] = items[key]
                return object
              }, {})
            for (let class_id in sorted_object) {
                let item = items[class_id]
                // 行を追加
                worksheet.addRow({class: class_id, name: item.name, remarks1: item.remaks1, remarks2: item.remaks2,
                                    remarks_pair: item.remarks_pair, count: item.count})
            }
        }

        // UInt8Arrayを生成
        const uint8Array = await workbook.xlsx.writeBuffer()
        // Blobを生成
        const blob = new Blob([uint8Array], {type: 'application/octet-binary'})
        // DL用URLを生成し、aタグからダウンロードを実行
        const url = window.URL.createObjectURL(blob)
        // aタグを生成
        const a = document.createElement('a')
        // aタグのURLを設定
        a.href = url
        // aタグにdownload属性を付け、URLがダウンロード対象になるようにします
        a.download = `${file_name}.xlsx`
        // aタグをクリックさせます
        a.click()
        // ダウンロード後は不要なのでaタグを除去
        a.remove()
    }

    /**
     * CSV用データを新規追加または数量カウントアップ
     * @param {Array} items CSV用データ配列
     * @param {string} label ラベル名
     */
    addNewCSVItem(items, label, classInfo, remarks_pair="") {
        // 既に同一のキーがある場合は、カウントアップ
        if (label in items) {
            var copied = _.cloneDeep(items[label])
            copied.count = copied.count + 1 // 数量カウントアップ
            items[label] = copied
        }
        // 新規の場合は数値1で追加
        else {
            items[label] = {
                count: 1,
                name: classInfo != null ? classInfo.common_name : "",
                remarks1: classInfo != null ? classInfo.remarks1 : "",
                remarks2: classInfo != null ? classInfo.remarks2 : "",
                remarks_pair: remarks_pair
            }
        }
    }

    /**
     * 2つの矩形間の最短距離（辺の中心を含めた8座標）
     * @param {node} bbox1 バウンディングボックス1
     * @param {node} bbox2 バウンディングボックス2
     */
    closestLength2p(bbox1, bbox2) {

        var minLength = Number.MAX_SAFE_INTEGER
        const rect8pt1 = this.rect8pt(bbox1)
        const rect8pt2 = this.rect8pt(bbox2)

        for (var i=0; i<rect8pt1.length; i++){
            for (var j=0; j<rect8pt2.length; j++) {
                var len = this.length2p(rect8pt1[i].x, rect8pt1[i].y, rect8pt2[j].x, rect8pt2[j].y)
                if (len < minLength) {
                    minLength = len
                }

            }
        }

        return minLength
    }

    /**
     * 矩形の頂点、辺中心点の8点を取得
     *
     *  1 2 3
     *  8   4
     *  7 6 5
     *
     * @param {node} bbox バウンディングボックス
     */
    rect8pt(bbox) {
        const x1 = bbox.x
        const y1 = bbox.y

        const x2 = x1 + bbox.width/2
        const y2 = y1

        const x3 = x1 + bbox.width
        const y3 = y1

        const x4 = x3
        const y4 = y1 + bbox.height/2

        const x5 = x3
        const y5 = y1 + bbox.height

        const x6 = x2
        const y6 = y5

        const x7 = x1
        const y7 = y5

        const x8 = x1
        const y8 = y4

        const basePt = [
            {x:x1, y:y1},{x:x2, y:y2},{x:x3, y:y3},{x:x4, y:y4},
            {x:x5, y:y5},{x:x6, y:y6},{x:x7, y:y7},{x:x8, y:y8}
        ]

        return basePt
    }

    /**
     * 2点間の距離を計測する
     * @param {Int} x1 座標1のX座標
     * @param {Int} y1 座標1のY座標
     * @param {Int} x2 座標2のX座標
     * @param {Int} y2 座標2のY座標
     * @returns 距離
     */
    length2p(x1, y1, x2, y2) {
        return parseInt(Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2)))
    }

    /**
     * クラス一覧のインデックスからクラス情報を参照する
     * @param {Int} index クラス一覧のインデックス
     * @returns
     */
    getClassInfoByIndex(index) {
        if (this.aimodel.classes.length-1 < index) {
            return null
        }
        // 学習済みクラスからデータを取得する
        let classes = utils.selectClass(this.aimodel.classes, true)
        return {
            name: classes[index].name,
            common_name: classes[index].common_name,
            remarks1: classes[index].remarks1,
            remarks2: classes[index].remarks2,
            color: classes[index].color,
            ocr_run: classes[index].ocr_run,
            ocr_pre_rotate: classes[index].ocr_pre_rotate,
        }
    }

    /**
     * クラス名からクラス情報を参照する
     * @param {String} label クラスのラベル名
     * @returns ラベル情報Dict、なければnull {タイト, 備考1, 備考2}
     */
    getClassInfoByLabel(label) {
        var classObj = this.aimodel.classes.filter(c => c.name == label)

        if (classObj.length == 1) {
            return {
                name: classObj[0].name,
                common_name: classObj[0].common_name,
                remarks1: classObj[0].remarks1,
                remarks2: classObj[0].remarks2,
                color: classObj[0].color,
                ocr_run: classObj[0].ocr_run,
                ocr_pre_rotate: classObj[0].ocr_pre_rotate,
            }
        } else {
            return null
        }
    }

    /**
     * OCR実行
     */
    async runOCR() {

        var bboxes = this.stage.find('.bbox')
        var selected_bboxes = bboxes.filter((bbox) => {
            // 選択範囲と交差または、含まれる
            const bbox_rect = {x:bbox.x(), y:bbox.y(), width:bbox.width(), height:bbox.height()}
            return (this.isIntersectionSelectionArea(bbox_rect) || this.isIncludedInSelectionArea(bbox_rect)) && bbox.isVisible()
        }
        );
        if (selected_bboxes.length == 0) {
            return false
        }

        const worker = createWorker();

        // Tesseract init
        await worker.load();
        await worker.loadLanguage(this.aimodel.ocr_language);
        await worker.initialize(this.aimodel.ocr_language);

        for (var i=0; i<selected_bboxes.length; i++) {

            var label = selected_bboxes[i].getAttr('label')
            var classInfo = this.getClassInfoByLabel(label)

            if (!classInfo.ocr_run) {
                continue
            }

            var x = selected_bboxes[i].getAttr('x')
            var y = selected_bboxes[i].getAttr('y')
            var width = selected_bboxes[i].getAttr('width')
            var height = selected_bboxes[i].getAttr('height')
            var ocr_pre_rotate = classInfo.ocr_pre_rotate

            const canvas = document.createElement('canvas')
            canvas.width = width
            canvas.height = height
            const ctx = canvas.getContext('2d')

            ctx.clearRect(0, 0, width, height)

            // OCR前に回転する
            if (ocr_pre_rotate != 0) {
                ctx.save()
                ctx.translate(width/2, height/2)
                ctx.rotate(ocr_pre_rotate * Math.PI/180)
                ctx.drawImage(this.image, x, y, width, height, -width/2, -height/2, width, height)
                ctx.restore()
            } else {
                ctx.drawImage(this.image, x, y, width, height, 0, 0, width, height)
            }

            try {
                await new Promise((resolve, reject) => {
                    var img = new Image();
                    img.crossOrigin = 'anonymous'

                    img.onload = async () => {
                        var { data: { text } } = await worker.recognize(img)

                        // 最終位置の改行削除
                        text = text.replace(/\n$/, '')

                        selected_bboxes[i].setAttr('ocr_result', text)
                        this.drawOCRLabel(selected_bboxes[i], text)
                        resolve()
                    }
                    img.onerror = (err) => {
                        reject(err)
                    }

                    img.src = canvas.toDataURL("image/png")
                })
            }
            catch(err) {
                console.log(err)
                await worker.terminate();
            }
        }

        await worker.terminate();
    }

    /**
     * bboxに関連するラベルを検索する
     * @param {node} bbox Konva矩形オブジェクト
     * @returns ラベルnode
     */
    findLabel(bbox) {
        var id = this.getBBoxIndex(bbox)
        var label = this.stage.find("#label-"+id)[0]
        if (typeof label !== "undefined") {
            return label
        } else {
            return null
        }
    }

    /**
     * bboxに関連するOCRラベルを検索する
     * @param {node} bbox Konva矩形オブジェクト
     * @returns OCRラベルnode
     */
    findOCRLabel(bbox) {
        var id = this.getBBoxIndex(bbox)
        var label = this.stage.find("#ocr-"+id)[0]
        if (typeof label !== "undefined") {
            return label
        } else {
            return null
        }
    }

    /**
     * UNDO情報登録
     * @param {Int} page ページ番号
     * @param {obj} undoData Undoデータ
     */
    addUndo(page, data) {
        if (page in this.undo) {
            this.undo[page].push(data)
        } else {
            this.undo[page] = [data]
        }
        this.updateMenuItemFunc()
    }
    /**
     * REDO情報登録
     * @param {Int} page ページ番号
     * @param {obj} redoData Undoデータ
     */
    addRedo(page, data) {
        if (page in this.redo) {
            this.redo[page].push(data)
        } else {
            this.redo[page] = [data]
        }
        this.updateMenuItemFunc()
    }

    /**
     * UNOD実行
     * @param {Int} page ページ番号
     */
    doUndo(page) {
        if (!(page in this.undo)) return
        if (this.undo[page].length == 0) return

        var undoObj = this.undo[page].pop()

        // 生成用のUNDOなので削除処理
        if (undoObj.type == this.UNDO_CREATE) {
            this.addRedo(page, _.cloneDeep(undoObj))
            this.deleteBbox(undoObj.data)
        }
        // 削除のUNDOなので作成処理
        else if (undoObj.type == this.UNDO_DELETE) {
            var bbox = this.duplicateBoundingBox(undoObj.data)
            this.replaceUndoRedoObject(page, undoObj.data, bbox)
            this.addRedo(page, { type:undoObj.type, data:bbox })
        }
        // 移動のUNDO
        else if (undoObj.type == this.UNDO_MOVE) {
            var info = this.getBBoxInfo(undoObj.data)
            undoObj.data.x(undoObj.info.x)
            undoObj.data.y(undoObj.info.y)
            this.updateLabelPos(undoObj.data)

            this.addRedo(page, {
                type:undoObj.type,
                data:undoObj.data,
                info:info
            })
        }
        // クラス変更のUNDO
        else if (undoObj.type == this.UNDO_UPDATE) {
            info = this.getBBoxInfo(undoObj.data)
            this.updateBbox(undoObj.data, undoObj.info.label, undoObj.info.color, undoObj.info.score)

            this.updateLabelPos(undoObj.data)

            this.addRedo(page, {
                type:undoObj.type,
                data:undoObj.data,
                info:info
            })
        }
        this.updateMenuItemFunc()
    }

    /**
     * REDO実行
     * @param {Int} page ページ番号
     */
    doRedo(page) {
        if (!(page in this.redo)) return
        if (this.redo[page].length == 0) return

        var redoObj = this.redo[page].pop()

        // 生成処理のREDOなので生成処理
        if (redoObj.type == this.UNDO_CREATE) {
            var bbox = this.duplicateBoundingBox(redoObj.data)
            this.replaceUndoRedoObject(page, redoObj.data, bbox)
            this.addUndo(page, { type:redoObj.type, data:bbox })
        }
        // 削除のREDOなので削除
        else if (redoObj.type == this.UNDO_DELETE) {
            this.addUndo(page, _.cloneDeep(redoObj))
            this.deleteBbox(redoObj.data)
        }
        // 移動のREDO
        else if (redoObj.type == this.UNDO_MOVE) {
            var info = this.getBBoxInfo(redoObj.data)
            redoObj.data.x(redoObj.info.x)
            redoObj.data.y(redoObj.info.y)
            this.updateLabelPos(redoObj.data)

            this.addUndo(page, {
                type:redoObj.type,
                data:redoObj.data,
                info:info
            })
        }
        // クラス変更のREDO
        else if (redoObj.type == this.UNDO_UPDATE) {
            info = this.getBBoxInfo(redoObj.data)
            this.updateBbox(redoObj.data, redoObj.info.label, redoObj.info.color, redoObj.info.score)

            this.addUndo(page, {
                type:redoObj.type,
                data:redoObj.data,
                info:info
            })
        }
        this.updateMenuItemFunc()
    }

    /**
     * UNDO、REDO時に複製されたbboxで編集履歴のbboxを書き換える
     * @param {Int} page ページ番号
     * @param {object} historyBox 編集対象bbox
     * @param {object} duplicatedBox 複製後bbox
     */
    replaceUndoRedoObject(page, historyBox, duplicatedBox)
    {
        if ((page in this.undo) && this.undo[page].length != 0) {
            this.replaceObject(this.undo[page], historyBox, duplicatedBox)
        }
        if ((page in this.redo) && this.redo[page].length != 0) {
            this.replaceObject(this.redo[page], historyBox, duplicatedBox)
        }
    }

    /**
     * 編集履歴のオブジェクトを複製後のオブジェクトに書き換える
     * @param {object} editHistory 編集履歴
     * @param {object} historyBox 編集対象bbox
     * @param {object} duplicatedBox 複製後bbox
     */
    replaceObject(editHistory, historyBox, duplicatedBox)
    {
        editHistory.forEach(function(elm, index) {
            if (elm.data._id == this._id) {
                editHistory[index].data = duplicatedBox
            }
        }, historyBox)
    }

    /**
     * 編集履歴を初期化する
     * @param {Int} page ページ番号
     */
    resetEditHistory(page)
    {
        this.resetUndoObject(page)
        this.resetRedoObject(page)
    }

    /**
     * UNDOオブジェクトを初期化する
     * @param {Int} page ページ番号
     */
    resetUndoObject(page)
    {
        if (page in this.undo) {
            delete this.undo[page]
            this.updateMenuItemFunc()
        }
    }

    /**
     * REDOオブジェクトを初期化する
     * @param {Int} page ページ番号
     */
    resetRedoObject(page)
    {
        if (page in this.redo) {
            delete this.redo[page]
            this.updateMenuItemFunc()
        }
    }

    /**
     * 描画されているバウンディングボックスの数を取得する
     */
    getBBoxCount()
    {
        // 生成済みのバウンディングボックスを収集する
        let bboxes = this.layer.getChildren(function(node){
            return node.hasName('bbox')
        })
        return bboxes.length
    }

    /**
     * バウンディングボックスに表示するラベルを取得する
     * @param {String} label クラスラベル
     */
    getDisplayLabel(label)
    {
        let display_label = ""
        if (this.DISPLAY_LABEL_TYPE == 0) {
            display_label = label
        } else if (this.DISPLAY_LABEL_TYPE == 1) {
            const classInfo = this.getClassInfoByLabel(label)
            display_label = classInfo != null ? classInfo.common_name : label
            if (display_label == "") {
                display_label = label
            }
        }
        return display_label
    }
}