import { StatusCodes } from "http-status-codes";
import Path from "path";

class notificationService {
    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants, passwordHash }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.passwordHash = passwordHash;
    }

    /*
     Function to change the status of notification
     @requestData request req body
   */
    async changeNotificationStatus(requestData, userData) {
        try {
            // Get user id 
            const userId = userData.user_id;

            // Prepare query
            const where = { id: userId }

            // Get user data 
            const userDetail = await this.baseModel.fetchObjWithSingleRecord(where, ["first_name", "notification_enable"], this.tableConstants.C2C_USERS);

            //Check if already status exits in db then return error
            if (userDetail.notification_enable == requestData.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "NOTIFICATION_STATUS_ALREADY_EXISTS")
            }

            // Update notifiaction status 
            let updateResult = await this.baseModel.updateObj({ notification_enable: requestData.status }, where, this.tableConstants.C2C_USERS);

            if (updateResult) {
                // return login success response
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

export default notificationService;
