import { StatusCodes } from "http-status-codes";

//Delete user service
class logoutUserService {

    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
    }

    /*
       Function to logout account
       @userData data
     */
    async logoutAccount( userData ) {
        try {
            //user devices data update
            const deviceData = {
                'device_token': '',
                'device_id': ''
            },
            whereQuery = {
                'user_id': userData.user_id,
                'device_id': userData.device_id
            }
            //Check user exists or not
            const checkUser = await this.baseModel.fetchObjWithSelectedFields({id: userData.user_id}, ['id'], this.tableConstants.C2C_USERS);
           
            if( checkUser.length <= 0 ) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_FOUND")
            }
            //Update device data
            await this.baseModel.updateObj(deviceData, whereQuery, this.tableConstants.C2C_USER_DEVICES);
            // return login success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

export default logoutUserService;

