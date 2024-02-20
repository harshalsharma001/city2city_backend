import { StatusCodes } from "http-status-codes";

//Delete user service
class deleteUserService {

    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
    }

    /*
       Function to delete account
       @userData data
     */
    async deleteAccount(userData) {
        try {
            //Prepare query
            const where = {
                'id': userData.user_id
            },
                //update data into user table
                updateData = {
                    'deleted_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                    'is_deleted': this.commonConstants.STATUS.DELETED
                },
                //user devices data update
                deviceData = {
                    'device_token': '',
                    'device_id': ''
                },
                whereQuery = {
                    'user_id': userData.user_id
                }
            let whereUserId = {};

            if (userData.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {
                whereUserId = { 'user_id': userData.user_id }
            } else {
                whereUserId = { 'driver_id': userData.user_id }
            }

            //Check any job is exits in db or not for user
            const checkJobs = await this.baseModel.fetchObjWithSelectedFields(whereUserId, ['id', 'request_status', 'job_status', 'driver_id'], this.tableConstants.C2C_JOBS);

            if (checkJobs.length > 0) {
                //Check user can delete account or not
                for (const item of checkJobs) {

                    if (item.request_status == this.commonConstants.JOB.REQUEST_STATUS.ACCEPT && (item.job_status == this.commonConstants.JOB.JOB_STATUS.PENDING || item.job_status == this.commonConstants.JOB.JOB_STATUS.INPROGRESS)) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_DELETED_ACCOUNT")
                    }
                }
                //Update deleted status
                await this.baseModel.updateObj(updateData, where, this.tableConstants.C2C_USERS);
                await this.baseModel.updateObj(deviceData, whereQuery, this.tableConstants.C2C_USER_DEVICES);

            } else {  // If any job not exits in db than hard deleted user
                await this.baseModel.deleteObj(where, this.tableConstants.C2C_USERS);
                await this.baseModel.deleteObj(whereQuery, this.tableConstants.C2C_USER_DEVICES);
            }

            // return login success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

export default deleteUserService;

