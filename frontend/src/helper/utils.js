export default {
    calcPageCount : function (dataCount) {
        // Django の settings.pyのREST_FRAMEWORK / PAGE_SIZEと同じ値にする
        // should equal to django settings.py REST_FRAMEWORK / PAGE_SIZE

        const data_per_page = 10;
        var page = Math.ceil(dataCount / data_per_page);
        return page;
    },

    // ファイルの拡張子を取得
    getFileExtension : function (file_path) {
        let baseName = file_path.split(/[\\/]/).pop()
        let pos = baseName.lastIndexOf(".");
        if (baseName === "" || pos < 1)
            return ""
        return baseName.slice(pos + 1).toLowerCase()
    },
}
