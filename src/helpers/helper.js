import DateTimeUtil from "~/utils/DateTimeUtil";


module.exports = (app) => {

    app.locals.changeFormat = function(date,formate="DD-MM-YYYY") {
        return DateTimeUtil.changeFormat(date,formate);
    }

    app.locals.getCurrentMonth = function() {
        return DateTimeUtil.getCurrentMonth();
    }

    app.locals.adminBaseUrl = function () {
        return process.env.ASSETS_URL_BASE
    }

    app.locals.appName = function () {
        return process.env.APP_NAME
    }

    app.locals.getCurrentYear = function() {
        return DateTimeUtil.getCurrentYear();
    }

    app.locals.getNextYear = function() {
        return this.DateTimeUtil.getNextYear();

    }
};