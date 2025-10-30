import cron from 'node-cron';
const cronService = require("./modules/driver_api/v1/crons/services/cronService");
import BaseModel from '~/models/BaseModel';
const { default: tableConstants } = require("./constants/tableConstants");
import DateTimeUtil from "./utils/DateTimeUtil";
const container = require('~/dependency'),
driverPaymentService = container.resolve("driverPaymentService");

const cronServiceObj = new cronService(),
    baseModellObj = new BaseModel(),
    DateTimeUtilObj = new DateTimeUtil();


function cronRun() {
    // At every 5 minutes.
    cron.schedule('*/5 * * * *', async function () {

        const currentTime = DateTimeUtilObj.getCurrentTimeObjForDB();

        await cronServiceObj.automaticCancelJobRequest();
        
        const cronRecord = {
            'name': 'Cancel automatic job request status',
            'function': 'automaticCancelJobRequest',
            'comment': 'Cancel job request status if driver not accept request in given time.',
            'created_at': currentTime
        }

        await baseModellObj.createObj(cronRecord, tableConstants.C2C_CRON_JOBS);

    });

    // At every 1 hour
    cron.schedule('0 * * * *', async function () {

        const currentTime = DateTimeUtilObj.getCurrentTimeObjForDB();

        await cronServiceObj.sendJobStartReminder();
        
        const cronRecord = {
            'name': 'Todays job notify',
            'function': 'sendJobStartReminder',
            'comment': 'Notify todays job to driver.',
            'created_at': currentTime
        }

        await baseModellObj.createObj(cronRecord, tableConstants.C2C_CRON_JOBS);

    });

    // At 12 AM
    cron.schedule('0 0 * * *', async function () {

        const currentTime = DateTimeUtilObj.getCurrentTimeObjForDB();

        await cronServiceObj.checkProfile();
        
        const cronRecord = {
            'name': 'Notify to driver for profile incomplete',
            'function': 'checkProfile',
            'comment': 'Notify profile incomplete to driver.',
            'created_at': currentTime
        }
        await baseModellObj.createObj(cronRecord, tableConstants.C2C_CRON_JOBS);

        // cron for driver payment
            const jobs = await baseModellObj.fetchCompletedUnreleasedJobs(tableConstants.C2C_JOBS);
            if (jobs?.length) {
                const encryptedJobIds = jobs.map(job => commonHelpers.encrypt(job.id));
                const jobIdList = encryptedJobIds.join(',');
                await driverPaymentService.getDriverPendingPayments(jobIdList);
            }

         const cronRecordForDriver = {
             name: "Driver payment for jobs completed 7 or more days ago",
             function: "getDriverPendingPayments",
             comment: "Process driver payments for jobs completed 7+ days ago",
             created_at: currentTime,
         };

            await baseModellObj.createObj(cronRecordForDriver, tableConstants.C2C_CRON_JOBS);

        

    });

     // Every day at 24hour
  cron.schedule("0 0 * * *", async function () {
    const currentTime = DateTimeUtilObj.getCurrentTimeObjForDB();

    await cronServiceObj.sendExpiryReminderToUsers(); // just call it

    const cronRecord = {
      name: "Notify users for expiring documents",
      function: "sendExpiryReminderToUsers",
      comment: "Send reminder 7 days before document expiry",
      created_at: currentTime,
    };

    await baseModellObj.createObj(cronRecord, tableConstants.C2C_CRON_JOBS);
  });

}

module.exports = {
    cronRun
}
