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

            let where = {
                "receiver_id": userId,
                "receiver_type": type
            },
                orWhere = {
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "type": this.commonConstants.NOTIFICATION_USER_TYPE.BROADCAST,
                    "receiver_id": null
                },
                typeAll = this.commonConstants.NOTIFICATION_USER_TYPE.TYPE_ALL;

            let receiver_type1 = {};
            if (req.user.user_role == this.commonConstants.USER_TYPE.DRIVER) {
                receiver_type1.receiver_type = this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER
            } else if (req.user.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {
                receiver_type1.receiver_type = this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER
            }

            const whereUnread = {
                "receiver_id": userId,
                "receiver_type": type,
                "is_read": 0
            },
                fetchUser = await this.baseModel.fetchFirstObj({ 'id': req.user.user_id }, this.tableConstants.C2C_USERS);

            if (req.user.user_role == this.commonConstants.USER_TYPE.ADMIN) {
                where = {
                    "receiver_type": type
                }
                orWhere = {}
                typeAll = 0;
            }

            const [fetchNotificationCount, fetchNotificationList, getUnreadCount] = await Promise.all([

                // Fetch notification count.
                this.baseModel.fetchNotificationData(fetchUser != undefined ? fetchUser.created_at : 0, fetchUser != undefined ? fetchUser.notification_clear_date : 0, where, orWhere, receiver_type1, this.commonConstants.FETCH_TYPE.COUNT, limit, offset, this.tableConstants.C2C_NOTIFICATIONS, typeAll),

                // Fetch notification list.
                this.baseModel.fetchNotificationData(fetchUser != undefined ? fetchUser.created_at : 0, fetchUser != undefined ? fetchUser.notification_clear_date : 0, where, orWhere, receiver_type1, this.commonConstants.FETCH_TYPE.LIST, limit, offset, this.tableConstants.C2C_NOTIFICATIONS, typeAll),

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

    async broadcastUserList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit;
            let totalData = offset + limit,
                loadMore = false;

            const user_type = req.query.user_type,
                search = req.query.search,
                where = {
                    'user_role': user_type,
                    'is_block': this.commonConstants.STATUS.UNBLOCK,
                    'is_active': this.commonConstants.STATUS.ACTIVE,
                    "is_deleted": this.commonConstants.STATUS.NOT_DELETED
                },
                selectColumn = ['id', 'first_name', 'last_name', 'email', 'user_role', 'signup_type', 'unique_id', 'dial_code', 'phone_number', 'created_at'];

            if (!user_type || user_type == '') {
                delete where.user_role;
            };
            const [fetchUserList, fetchUserListCount] = await Promise.all([
                this.baseModel.fetchBroadcastUsers(where, limit, offset, this.tableConstants.C2C_USERS, search, 0, selectColumn),
                this.baseModel.fetchBroadcastUsers(where, limit, offset, this.tableConstants.C2C_USERS, search, 1)
            ])
            const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
            const folderPath = this.commonConstants.ADMIN_CONSTANT.FILE_UPLOAD_PATH;
            for (let index = 0; index < fetchUserList.length; index++) {
                const element = fetchUserList[index];
                element.id = await this.commonHelpers.encrypt(element.id);
                // element.profile_img = element.profile_img == null ? `${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg` : `${process.env.S3_BASE_PATH}${folderPath}/${element.profile_img}`
            }
            if (totalData < fetchUserListCount) {
                loadMore = true;
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { fetchUserList, loadMore, fetchUserListCount });
        } catch (error) {
            this.logger.error(error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    async broadcastNotification(req) {
        try {
            const user_type = req.body.user_type,
                title = req.body.title,
                description = req.body.description;
            let user_id = req.body.user_id.split(',');

            if (user_id) {
                if (Array.isArray(user_id) == false) {
                    user_id = [user_id];
                }
            }

            this.sendNotificationToUsers(user_id, user_type, title, description)

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error(error);
            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
        }
    }

    async sendNotificationToUsers(user_id, user_type, title, description) {

        try {
            var notificationData = {
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "type": this.commonConstants.NOTIFICATION_TYPE.BROADCAST,//broadcast
                "title": title,
                "action": this.commonConstants.NOTIFICATION_TYPE.ACTION_BROADCAST,
                "description": description,
            }

            if (user_id && user_id.length > 0 && user_id[0] != '') {

                for (let index = 0; index < user_id.length; index++) {
                    let element = user_id[index];

                    element = await this.commonHelpers.decrypt(element)

                    const userDetail = await this.baseModel.fetchJoinObj({ 'c2c_users.id': element, 'is_block': this.commonConstants.STATUS.UNBLOCK, 'is_active': this.commonConstants.STATUS.ACTIVE, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED }, 'user_id', this.tableConstants.C2C_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);

                    notificationData.receiver_id = element;

                    notificationData.receiver_type = userDetail.user_role == "driver" ? 1 : 2;

                    await this.commonHelpers.setNotification(notificationData);

                }
            } else {

                const where = {
                    'user_role': user_type,
                    'is_block': this.commonConstants.STATUS.UNBLOCK,
                    'is_active': this.commonConstants.STATUS.ACTIVE,
                    "is_deleted": this.commonConstants.STATUS.NOT_DELETED
                };

                // when selected all
                if (!user_type || user_type == '') {
                    delete where.user_role;
                }

                const userDetail = await this.baseModel.fetchJoinObj(where, 'user_id', this.tableConstants.C2C_USER_DEVICES, 'id', this.tableConstants.C2C_USERS, false);

                for (let index = 0; index < userDetail.length; index++) {
                    const element = userDetail[index];

                    notificationData.receiver_id = element.id;
                    notificationData.receiver_type = user_type == "driver" ? 1 : (user_type === "customer" ? 2 : 3);
                    notificationData.is_read = this.commonConstants.NOTIFICATION_TYPE.READ
                    // notificationData.action = user_type == "driver" ? "broadcast_to_driver" : (user_type === "customer" ? "broadcast_to_customer" : "broadcast");
                    let notificationType = index == 0 ? false : true,
                        notifyId = notificationType == true ? false : true;

                    await this.commonHelpers.setNotification(notificationData, true, notificationType, notifyId);
                }
            }

            return true;
        } catch (error) {
            return error;
        }

    }

    async clearAllNotification(req) {

        try {

            if (req.user.user_role != this.commonConstants.USER_TYPE.ADMIN) {

                // Decrypt the id from the request parameters
                let id = this.commonHelpers.decrypt(req.params.id);
                var userDetail = await this.baseModel.fetchObjWithSingleRecord({ id: id }, ["id"], this.tableConstants.C2C_USERS);

                if (!userDetail) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ID');
                }

                await this.baseModel.deleteObj({ 'receiver_id': id }, this.tableConstants.C2C_NOTIFICATIONS);
                await this.baseModel.updateObj({ 'notification_clear_date': this.DateTimeUtil.getCurrentTimeObjForDB() }, { id: id }, this.tableConstants.C2C_USERS);

            } else {

                await this.baseModel.deleteObj({ 'receiver_type': this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN }, this.tableConstants.C2C_NOTIFICATIONS);

            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            console.log(error);
            this.logger.error(error);
        }

    }

    async broadcastNotificationList(req) {
        try {
            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit;
            let totalData = offset + limit,
                loadMore = false;

            var broadcastList = await this.baseModel.fetchBroadcastList({ type: this.commonConstants.NOTIFICATION_TYPE.BROADCAST }, this.tableConstants.C2C_NOTIFICATIONS, limit, offset),
                broadcastListCount = await this.baseModel.fetchBroadcastList({ type: this.commonConstants.NOTIFICATION_TYPE.BROADCAST }, this.tableConstants.C2C_NOTIFICATIONS)

            // Encrypt id.
            broadcastList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id);
            });

            if (totalData < broadcastListCount) {
                loadMore = true;
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { broadcastList: broadcastList, broadcastListCount: broadcastListCount, loadMore: loadMore });

        } catch (error) {
            console.log(error);
            console.log(error);
            this.logger.error(error);
        }
    }

    async deleteBroadcastNotification(req) {

        try {
            // Decrypt the id from the request parameters
            let id = this.commonHelpers.decrypt(req.params.id);
            var notificationDetail = await this.baseModel.fetchObjWithSingleRecord({ id: id }, ["id"], this.tableConstants.C2C_NOTIFICATIONS);

            if (!notificationDetail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ID');
            }

            await this.baseModel.deleteObj({ 'id': id }, this.tableConstants.C2C_NOTIFICATIONS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            console.log(error);
            this.logger.error(error);
        }

    }

}

export default notificationService;
