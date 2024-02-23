import { StatusCodes } from "http-status-codes";
import Path from "path";

class userLocationService {
    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
    }

    /*
     Function to save user location
     @requestData request req body
   */
    async saveLocationData(requestData, userData) {
        try {
            // Get user id 
            const userId = userData.user_id,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userType = userData.user_role == this.commonConstants.USER_TYPE.DRIVER ? this.commonConstants.USER_TYPE.YES: this.commonConstants.USER_TYPE.NO;

            // Prepare query
            const where = { user_id: userId },
                locationDataObj = {
                    "location": requestData.location,
                    "latitude": requestData.latitude,
                    "longitude": requestData.longitude,
                    "user_id": userId,
                    "user_type": userType
                }

            // Check user location data exists or not for update
            const locationData = await this.baseModel.fetchObjWithSingleRecord(where, ["id"], this.tableConstants.C2C_USER_LOCATION);
          
            if (locationData) {
                try {
                    //Assing updated_at in locationDataObj
                    locationDataObj.updated_at = currentTime;

                    //Update user location data
                    let updateResult = await this.baseModel.updateObj(locationDataObj, where, this.tableConstants.C2C_USER_LOCATION);

                    if (updateResult) {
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

            try {
                //Assing created_at in locationDataObj
                locationDataObj.created_at = currentTime;
                // Insert location data
                const userLocationData = await this.baseModel.createObj(locationDataObj, this.tableConstants.C2C_USER_LOCATION);

                if (userLocationData) {
                    // return success response
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                }

            } catch (error) {
                // Log any errors that occur
                this.logger.error(error);
                // Return the error object
                return error;
            }


        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

}

export default userLocationService;
