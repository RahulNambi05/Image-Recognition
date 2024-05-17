export default {
    /**
     * number of items in the data table
     *     Django の settings.pyのREST_FRAMEWORK / PAGE_SIZEと同じ値にする
     *     should equal to django settings.py REST_FRAMEWORK / PAGE_SIZE
     * @type {Number}
     */
    DATA_TABLE_ITEMS : 10,

    /**
     * calculate page count from number of data and items per page
     * @param {Number} dataCount number of selected data count
     * @returns {Number} page count
     */
    calcPageCount : function (dataCount) {
        const data_per_page = this.DATA_TABLE_ITEMS;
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

    /**
     * create API URL from base URL and query params
     * @param {string} baseUrl
     * @param {object} params
     * @returns {string}
     */
    createApiUrl : function(baseUrl, params) {
        let apiUrl = baseUrl + this.createQueryParam(params)
        console.log(apiUrl)
        return apiUrl
    },

    /**
     * create query parameter from object
     * @param {object} param
     * @returns {string}
     */
    createQueryParam : function(param) {
        /*
        data = {
            page: 1,
            search: "検索文字列",
        }
        query: ?page=1&search=検索文字列
        */
        let query  = '';
        let paramCount = 0;
        if(param === void 0) {
            return query;
        }
        if( Object.keys(param).length == 0) {
            return query;
        }
        Object.keys(param).forEach(function(key){
            if (param[key] !== '') {
                if (paramCount == 0) {
                    query = `?${key}=${param[key]}`;
                }
                else {
                    query += `&${key}=${param[key]}`;
                }
                paramCount += 1;
            }
        })
        return query;
    },

    /**
     * get error message from http response
     * @param {*} err
     */
    getErrorMessage: function(err) {
        let msgJson = JSON.parse(err.request.response)
        let errMsg = ""
        Object.values(msgJson).forEach(function(value){
            errMsg += value+"\n"
        })
        console.log(errMsg)
        return errMsg
    },

    /**
     * UUIDを生成する
     * @returns UUID
     */
    generateUUID() {
        // https://github.com/GoogleChrome/chrome-platform-analytics/blob/master/src/internal/identifier.js
        // const FORMAT: string = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx";
        let chars = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".split("");
        for (let i = 0, len = chars.length; i < len; i++) {
            switch (chars[i]) {
                case "x":
                    chars[i] = Math.floor(Math.random() * 16).toString(16);
                    break;
                case "y":
                    chars[i] = (Math.floor(Math.random() * 4) + 8).toString(16);
                    break;
            }
        }
        return chars.join("");
    },

    /**
     * クラスの一覧から学習済み or 未学習のみを取り出す
     * @param {object} classes
     * @param {Boolean} is_learned
     * @returns {list} class list
     */
    selectClass(classes, is_learned=true) {
        return classes.filter(c => {
            return c.learned_class === is_learned
        })
    }
}
