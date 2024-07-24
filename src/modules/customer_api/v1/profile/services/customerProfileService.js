import { StatusCodes } from "http-status-codes";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

class customerProfileService {
    constructor({
        customerProfileModel,
        DateTimeUtil,
        logger,
        commonHelpers,
        commonConstants,
        tableConstants,
        Email
    }) {
        this.profileModel = customerProfileModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.Email = Email;
    }

    /*
      Function to save support data
      @requestData userData data
    */

    async saveSupportData(requestData, userData) {
        try {
            const userId = userData.user_id,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear(),
                support_category_id = await this.commonHelpers.decrypt(requestData.support_category_id),
                fetchCategory = await this.profileModel.fetchObjWithSingleRecord({ 'id': support_category_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, ['name'], this.tableConstants.C2C_SUPPORT_CATEGORIES);

            if (!fetchCategory) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
            }

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.CUSTOMER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "DRIVER_DOES_NOT_PERMISSION")
            }

            const supportObj = {
                "user_id": userId,
                "title": requestData.title,
                "description": requestData.description,
                "user_role": this.commonConstants.USER_TYPE.CUSTOMER,
                "support_category_id": support_category_id,
                "created_at": currentTime
            };

            //save data into db
            const resultData = await this.profileModel.createObj(supportObj, this.tableConstants.C2C_SUPPORTS);
            if (resultData) {

                //Get admin details
                const adminData = await this.profileModel.fetchAll(this.tableConstants.C2C_ADMIN)
                //Get user name
                const userData = await this.profileModel.fetchObjWithSingleRecord({ id: userId }, ['first_name', 'last_name'], this.tableConstants.C2C_USERS)

                /** Code for email  */
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: adminData[0].email, // Receiver email
                    subject: 'Customer - support ' + process.env.APP_NAME,
                    template: 'support', // The name of the template file i.e support.handlebars
                    context: {
                        adminName: adminData[0].fullname,
                        userName: `${userData.first_name} ${userData.last_name}`,
                        appName: process.env.APP_NAME,
                        logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                        title: requestData.title,
                        description: requestData.description,
                        currentYear: currentYear,
                        nextYear: nextYear
                    }
                };

                /** Send email code  */
                await this.Email.sendEmail(mailOptions).then(async (emailReturn) => {

                    if (!emailReturn.status) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')
                    }
                })

                let adminDetail = await this.profileModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                var notificationData = {
                    "sender_id": userId,
                    "receiver_id": adminDetail.id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "type": this.commonConstants.NOTIFICATION_TYPE.OTHER,
                    "type_id": resultData[0],
                    "title": "New Support",
                    "action": "new_support",
                    "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_NEW_SUPPORT")}`,
                }
                await this.commonHelpers.setNotification(notificationData);

                // return success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }
}

module.exports = customerProfileService; // export module 