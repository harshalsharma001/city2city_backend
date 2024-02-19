import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import tableConstants from '~/constants/tableConstants';

class driverService {
    constructor({
        driverServiceModel,
        DateTimeUtil,
        logger,
        commonHelpers
    }) {
        this.driverServiceModel = driverServiceModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
    }

    /*
      Function to save driver service data
      @requestData userData data
    */

    async saveServiceData(requestData, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id,
                category_ids = requestData.category_ids;

            //Convert id's into array
            const categoryIdsArray = category_ids.split(",");

            // Check user type
            if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Prepare query
            const where = { driver_id: userId };

            //Check data exits in db or not
            const driverServiceData = await this.driverServiceModel.fetchObjWithSelectedFields(where, ['id', 'category_id'], tableConstants.C2C_DRIVER_SERVICES);

            //Update service data
            if (driverServiceData.length > 0) {
                const [serviceIds] = [[]];

                for (const row of driverServiceData) {

                    // Push other service is's
                    serviceIds.push(row.id);
                }
                //Deleted existing record 
                await this.driverServiceModel.deleteData(tableConstants.C2C_DRIVER_SERVICES, serviceIds, "id");
            }

            //Create array 
            const objectsArray = [];

            categoryIdsArray.map(element => {
                //add driver_id, created_at and category_id keys in driver service object
                const serviceDataObj = {
                    driver_id: userId,
                    created_at: currentTime,
                    category_id: this.commonHelpers.decrypt(element)
                }
                objectsArray.push(serviceDataObj);
            });

            //Save driver service data into db
            const saveDriverServiceData = await this.driverServiceModel.batchinsertObjWithIds(objectsArray, tableConstants.C2C_DRIVER_SERVICES);

            if (saveDriverServiceData) {
                // return success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            } else {
                // error response
                return await this.commonHelpers.prepareResponse()
            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
    Function to fetch driver service data
    @requestData request user id
  */
    async driverServiceList(userData) {
        try {
            // Check user type
            if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                "driver_id": userData.user_id,
                "c.is_active": commonConstants.CATEGORY.STATUS.ACTIVE
            };

            // Fetch driver service list based on the query conditions
            const serviceListData = await this.driverServiceModel.getServiceList(where);
            let serviceList = {};
            // Encrypt service id
            if (serviceListData) {
                serviceList = serviceListData.map((item) => ({
                    ...item,
                    // Encrypt service id using commonHelpers
                    id: this.commonHelpers.encrypt(item.id)
                }));
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { serviceList: serviceList })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

}

module.exports = driverService; // export module 