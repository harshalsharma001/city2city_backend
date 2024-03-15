import cron from 'node-cron';
const cronService = require("./modules/driver_api/v1/crons/services/cronService");
const { default: tableConstants } = require("./constants/tableConstants");
import DateTimeUtil from "./utils/DateTimeUtil";

var cronServiceObj = new cronService();

function cronRun() {
    // At every minutes.
    cron.schedule('*/5 * * * *', async function () {
        console.log("aaaa")
        await cronServiceObj.automaticCancelJobRequest();
    });

}

module.exports = {
    cronRun
}
