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

    /**
     * Create service of notification list.
     * @param {*} req 
     * @returns 
     */
    async notificationList(req) {

        try {
            // Get page no. from request.
            let pageNo = req.query.page_no;

            if (pageNo <= 0 || pageNo === undefined) {
                pageNo = 1;
            }

            // Set page limit & offset.
            let limit = 10,
                offset = (pageNo - 1) * limit,
                totalData = offset + limit;

            var userId = "",
                type = "";

            if (req.user.user_role == this.commonConstants.USER_TYPE.DRIVER) {
                userId = req.user.user_id,
                    type = this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER
            } else if (req.user.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {
                userId = req.user.user_id,
                    type = this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER
            } else {
                userId = req.user.user_id,
                    type = this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN
            }

            const where = {
                "receiver_id": userId,
                "receiver_type": type
            }

            const whereUnread = {
                "receiver_id": userId,
                "receiver_type": type,
                "is_read": 0
            }

            const [fetchNotificationCount, fetchNotificationList, getUnreadCount] = await Promise.all([

                // Fetch notification count.
                this.baseModel.fetchNotificationData(where, this.commonConstants.FETCH_TYPE.COUNT, limit, offset, this.tableConstants.C2C_NOTIFICATIONS),

                // Fetch notification list.
                this.baseModel.fetchNotificationData(where, this.commonConstants.FETCH_TYPE.LIST, limit, offset, this.tableConstants.C2C_NOTIFICATIONS),

                this.baseModel.getCount(this.tableConstants.C2C_NOTIFICATIONS, whereUnread)
            ])

            // Encrypt type id & notification id.
            fetchNotificationList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id);
                element.type_id = this.commonHelpers.encrypt(element.type_id)
                // element.type = element.type === 1 ? "vehicle" : null
            });

            // Show load more status.
            let loadMore = false;
            if (totalData < fetchNotificationCount) {
                loadMore = true;
            }

            // Response data.
            const data = {
                "loadMore": loadMore,
                "totalCount": fetchNotificationCount,
                "totalUnreadcount": getUnreadCount,
                'notification_list': fetchNotificationList
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', data);
        } catch (error) {
            this.logger.error(error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');

        }
    }

    /**
     * Create service for notification is read.
     * @param {*} req 
     * @returns 
     */
    async readNotification(req) {

        try {
            const decryptId = await this.commonHelpers.decrypt(req.query.notification_id);

            var userId = "",
                type = "";

            if (req.user.user_role == this.commonConstants.USER_TYPE.DRIVER) {
                userId = req.user.user_id,
                    type = this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER
            } else if (req.user.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {
                userId = req.user.user_id,
                    type = this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER
            } else {
                userId = req.user.user_id,
                    type = this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN
            }

            const where = {
                "id": decryptId,
                "receiver_id": userId,
                "receiver_type": type
            },
                updateObj = {
                    "is_read": 1
                };

            const checkValidNotificationId = await this.baseModel.fetchObjWithSingleRecord(where, ["id"], this.tableConstants.C2C_NOTIFICATIONS)

            if (!checkValidNotificationId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_NOTIFICATION_ID');
            }

            // Update is read status. 
            await this.baseModel.updateObj(updateObj, where, this.tableConstants.C2C_NOTIFICATIONS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
        } catch (error) {
            this.logger.error(error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

}

export default notificationService;
