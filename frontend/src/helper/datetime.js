import Vue from 'vue'
import moment from 'moment'

export function dateTimeString(datetime) {

    // 現在日時
    var now = moment()

    // 経過時間ミリ秒を秒に変換
    var d = moment(datetime)
    var diff_sec = now.diff(d) / 1000

    if (diff_sec < 0) {
        return d.format('YYYY-MM-DD HH:mm')
    }

    // 5分未満
    if (diff_sec < 60*5) {
        return Vue.i18n.t('datetime.justnow')
    }
    // 1時間未満
    else if (diff_sec < 60*60) {
        var diff_mins = Math.floor(diff_sec / 60)
        return diff_mins.toString() + Vue.i18n.t('datetime.before_minus')
    }
    // 12時間未満
    else if (diff_sec < 60*60*12) {
        var diff_hours = Math.floor(diff_sec / 60*60)
        return diff_hours.toString() + Vue.i18n.t('datetime.before_hours')
    }

    return d.format('YYYY/MM/DD HH:mm')
}

export function dateString(datetime) {

    return moment(datetime).format('YYYY/MM/DD')
}
