import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import tableConstants from '~/constants/tableConstants';

class driverRadiusService {
    constructor({
        driverRadiusModel,
        DateTimeUtil,
        logger,
        commonHelpers
    }) {
        this.driverRadiusModel = driverRadiusModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
    }

    /*
      Function to save driver redius data
      @requestData userData data
    */

    async saveRadiusData(requestData, userData) {
        try {
            const userId = userData.user_id;

            // Check user type
            if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Prepare query
            const where = { id: userId };

            //update driver radius data into db
            await this.driverRadiusModel.updateObj({ radius: requestData.radius }, where, tableConstants.C2C_USERS);

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
    Function to fetch driver radius data
    @requestData request user id
  */
    async driverRadiusList(userData) {
        try {
            // Check user type
            if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                "id": userData.user_id
            };

            // Fetch driver radius data based on the query conditions
            const radiusData = await this.driverRadiusModel.fetchObjWithSelectedFields(where, ['radius'], tableConstants.C2C_USERS);

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', radiusData[0])

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }
}

module.exports = driverRadiusService; // export module 