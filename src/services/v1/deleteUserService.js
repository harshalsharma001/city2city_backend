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
            let whereRequest = {}, 
            whereUserId = {},
            whereInKey = "job_status",
            whereInReq = [this.commonConstants.JOB.JOB_STATUS.PENDING, this.commonConstants.JOB.JOB_STATUS.INPROGRESS]

            if (userData.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {
                whereUserId = { 'user_id': userData.user_id }
                whereRequest = { 'user_id': userData.user_id,'request_status': this.commonConstants.JOB.REQUEST_STATUS.ACCEPT }
            } else {
                whereUserId = { 'driver_id': userData.user_id }
                whereUserId = { 'driver_id': userData.user_id, 'request_status': this.commonConstants.JOB.REQUEST_STATUS.ACCEPT }
            }

            const checkJobs = await this.baseModel.fetchObjWhereIn(whereRequest, whereInKey, whereInReq, this.tableConstants.C2C_JOBS);
             
            //Check user can delete account or not
            if (checkJobs.length > 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_DELETED_ACCOUNT")
            } 

            //Check any job is exits in db or not for user of soft delete
            const checkJobsData = await this.baseModel.fetchObjWithSelectedFields(whereUserId, ['id'], this.tableConstants.C2C_JOBS);
            if( checkJobsData.length > 0 ) {
                  //Update deleted status
                await this.baseModel.updateObj(updateData, where, this.tableConstants.C2C_USERS);
                await this.baseModel.updateObj(deviceData, whereQuery, this.tableConstants.C2C_USER_DEVICES);
            }
            else {  // If any job not exits in db than hard deleted user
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

