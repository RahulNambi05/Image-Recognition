export default {
    calcPageCount : function (dataCount) {
    // Django の settings.pyのREST_FRAMEWORK / PAGE_SIZEと同じ値にする
    // should equal to django settings.py REST_FRAMEWORK / PAGE_SIZE

    const data_per_page = 10;
    var page = Math.ceil(dataCount / data_per_page);
    console.log(page);
    return page;
    }
}