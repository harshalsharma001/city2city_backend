import { StatusCodes } from "http-status-codes";
import tableConstants from '~/constants/tableConstants';
import DateTimeUtil from '~/utils/DateTimeUtil';
import logger from '~/utils/logger';
import commonConstants from '~/constants/commonConstants';
import commonHelpers from '~/helpers/commonHelpers';
import BaseModel from '~/models/BaseModel';
import cronModel from '../models/cronModel';
import i18n from "~/config/i18n.config";
import email from "~/libraries/Email";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

const baseModelObj = new BaseModel();
const cronModelObj = new cronModel();
const dateTimeUtilObj = new DateTimeUtil();
const emailObj = new email();
class cronService {

    /*
     * cancel automatic job request status
    */
    async automaticCancelJobRequest() {
        try {

            const where = {
                job_status: commonConstants.JOB.JOB_STATUS.PENDING,
                request_status: commonConstants.JOB.REQUEST_STATUS.PENDING
            }

            // Fetch job list
            const jobList = await baseModelObj.fetchObjWithSelectedFields(where, ['id', 'availability_date', 'availability_time', 'request_status'], tableConstants.C2C_JOBS);

            if (jobList.length > 0) {
                //Get diffrence b/w current time and job time
                jobList.forEach(async job => {
                    const timeDifference = dateTimeUtilObj.getTimeDiffernce(job.availability_time, job.availability_date);
                   
                    const where = { id: job.id },
                        updateData = { request_status: commonConstants.JOB.REQUEST_STATUS.REJECT_DRIVER }
                    //When diffrence is less than equal to 60 minutes 
                    if (timeDifference <= commonConstants.MINUTES) {
                        const result = await baseModelObj.updateObj(updateData, where, tableConstants.C2C_JOBS);
                        await baseModelObj.deleteObj({ 'job_id': job.id }, tableConstants.C2C_JOB_ASSIGNMENTS);
                    }

                });
            }
            // return success response
            return await commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
     * send job start reminder to driver
    */
    async sendJobStartReminder() {
        try {


            const whereUser = {
                user_role: commonConstants.USER_TYPE.DRIVER,
                is_deleted: commonConstants.STATUS.NOT_DELETED,
                is_active: commonConstants.STATUS.ACTIVE,
                is_block: commonConstants.STATUS.UNBLOCK,
            }

             // Fetch driver list
            const driverList = await baseModelObj.fetchObjWithSelectedFields(whereUser, ['id', 'first_name'], tableConstants.C2C_USERS);
         
            for (const driver of driverList) {

                const where = {
                    driver_id: driver.id,
                    job_status: commonConstants.JOB.JOB_STATUS.PENDING,
                    request_status: commonConstants.JOB.REQUEST_STATUS.ACCEPT
                }
    
                let date = dateTimeUtilObj.getCurrentDate();
    
                let timeRange = dateTimeUtilObj.getTimeRangeAfterOneHour();
    
                let whereRaw = `date(availability_date) = '${date}' AND availability_time BETWEEN '${timeRange.startTime}' AND '${timeRange.endTime}'`;
    
                // Fetch job list
                const jobList = await cronModelObj.jobList(where, ['id', 'user_id', 'driver_id', 'availability_date', 'availability_time'], tableConstants.C2C_JOBS, whereRaw);
    
                for (const job of jobList) {
    
                    let notificationData = {
                        "sender_id":  job.user_id,
                        "receiver_id": job.driver_id,
                        "sender_type": commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                        "receiver_type": commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                        "type": commonConstants.NOTIFICATION_TYPE.JOB,
                        "type_id": job.id,
                        "title": "Today's Job",
                        "action": "today_job",
                        "description": `${localeService.translate("NOTIFY_JOB_TODAY")}`,
                    };
        
                    await commonHelpers.setNotification(notificationData);
    
                }

            }

            // return success response
            return await commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            logger.error(error);
            // Return the error object
            return error;
        }
    }


     /*
     * send job start reminder to driver
    */
    async checkProfile() {
        try {
            const whereUser = {
                "d.user_role": commonConstants.USER_TYPE.DRIVER,
                "d.is_deleted": commonConstants.STATUS.NOT_DELETED,
                "d.is_active": commonConstants.STATUS.ACTIVE,
                "d.is_block": commonConstants.STATUS.UNBLOCK,
            }
            const currentYear = dateTimeUtilObj.getCurrentYear(),
            nextYear = dateTimeUtilObj.getNextYear();

            // Fetch driver list
            const driverList = await cronModelObj.getIncompleteProfileDrivers(whereUser, tableConstants.C2C_USERS);
       
            for (const driver of driverList) {
                /** Code for email to driver */
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: driver.email, // Receiver email
                    subject: 'Driver profile incomplete ' + process.env.APP_NAME,
                    template: 'driverProfileIncomplete',
                    context: {
                        first_name: driver.first_name,
                        last_name: driver.last_name,
                        appName: process.env.APP_NAME,
                        logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                        admin_base_url: process.env.ASSETS_URL_BASE,
                        currentYear: currentYear,
                        nextYear: nextYear
                    }
                };
                const aa = await emailObj.sendEmail(mailOptions);
               
            }

            // return success response
            return await commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            logger.error(error);
            // Return the error object
            return error;
        }
    }


     async sendExpiryReminderToUsers() {
    try {
      // Step 1: Fetch expiring documents
      const expiringDocs = await cronModelObj.getDocumentsExpiringSoon(
        tableConstants.C2C_USERS,
        tableConstants.C2C_USER_DOCUMENTS,
        commonConstants.DRIVER_DOC_EXPIRE_NOTIFY.BEFORE_DAYS
      );

      // Step 2: Fetch the first admin from c2c_admin
      const adminData = await baseModelObj.fetchObj(
        {},
        tableConstants.C2C_ADMIN
      );
      if (!adminData?.length) {
        throw new Error("No admin user found in the system");
      }
      const sender_id = adminData[0].id;

      // Step 3: Send notification for each expiring document
      for (const doc of expiringDocs) {
        const { user_id, first_name, last_name, document_type, expiry_date } =
          doc;

        const formattedDate = new Date(expiry_date).toLocaleDateString(
          "en-US",
          {
            day: "2-digit",
            month: "long",
            year: "numeric",
          }
        );

        const message = `Hello ${first_name} ${last_name}, our system shows that your ${document_type.replaceAll(
          "_",
          " "
        )} will expire on ${formattedDate}. To ensure you continue receiving jobs, please upload your renewed document. If you've already updated it, you may disregard this message.`;

        const notificationData = {
          sender_id, // fetched dynamically
          receiver_id: user_id,
          sender_type: commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
          receiver_type: commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
          type: commonConstants.NOTIFICATION_TYPE.DOCUMENT,
          type_id: null,
          title: "Document Expiry Reminder",
          action: "document_expiry",
          description: message,
        };

        await commonHelpers.setNotification(notificationData);
      }

      return expiringDocs;
    } catch (error) {
      logger.error("Error in sendExpiryReminderToUsers:", error);
      return error;
    }
  }

}

module.exports = cronService; // export module 