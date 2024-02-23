import { StatusCodes } from "http-status-codes";
import commonConstants from '~/constants/commonConstants';
import tableConstants from '~/constants/tableConstants';

class priceSettingService {
    constructor({
        priceSettingModel,
        DateTimeUtil,
        logger,
        commonHelpers
    }) {
        this.priceSettingModel = priceSettingModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
    }

    /*
      Function to save driver schedule data
      @requestData userData data
    */

    async savePriceData(requestData, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id;

            // Check user type
            if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }
            // Check if price_settng_json is a valid JSON
            let isJson = await this.commonHelpers.isValidJson(
                requestData.price_setting
            );

            // Return response if price_settng_item is not in a valid JSON format
            if (!isJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "PRICE_SETTING_DATA_NOT_JSON_FORMAT")
            }

            //parse the price setting json data
            const jsonData = JSON.parse(requestData.price_setting),
                vehicleTypeId = this.commonHelpers.decrypt(jsonData[0].vehicle_type_id),

                //prepare query for fetch driver vehicle data
                whereVehicle = { vehicle_type_id: vehicleTypeId, user_id: userId, is_deleted: commonConstants.STATUS.NOT_DELETED };

            //Check user vehicle exists or not according to vehicle type
            const uservehicleData = await this.priceSettingModel.fetchObjWithSingleRecord(whereVehicle, ['id'], tableConstants.C2C_USER_VEHICLES);

            if (!uservehicleData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PLEASE_ADD_VEHICLE')
            }
            // Prepare query
            const where = { driver_id: userId, vehicle_type_id: vehicleTypeId };

            //Check id exits in db or not
            const PriceSettingData = await this.priceSettingModel.fetchObjWithSelectedFields(where, ['id', 'price_type', 'price_value'], tableConstants.C2C_DRIVER_PRICE_SETTING);

            //Update price data
            if (PriceSettingData.length > 0) {
                const [priceSettingIds] = [[]];

                for (const row of PriceSettingData) {
                    // Push other properties unconditionally
                    priceSettingIds.push(row.id);
                }

                //Deleted existing record 
                await this.priceSettingModel.deleteData(tableConstants.C2C_DRIVER_PRICE_SETTING, priceSettingIds, "id");
            }

            const priceSetting = jsonData.map((item) => ({
                ...item,
                //add driver_id, created_at keys in driver price setting object
                driver_id: userId,
                created_at: currentTime,
                vehicle_type_id: this.commonHelpers.decrypt(item.vehicle_type_id)
            }));

            //Save driver price setting data into db
            const savePriceSettingData = await this.priceSettingModel.batchinsertObjWithIds(priceSetting, tableConstants.C2C_DRIVER_PRICE_SETTING);

            if (savePriceSettingData) {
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
    Function to fetch price setting data
    @requestData request user id
    @reqQuery request page_no
  */
    async priceSettingList(reqQuery, userData) {
        try {

            // Decrypt the vehicle_type_id from the request parameters
            const vehicleTypeId = this.commonHelpers.decrypt(reqQuery.vehicle_type_id);

            // Check user type
            if (userData.user_role !== commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                driver_id: userData.user_id,
                vehicle_type_id: vehicleTypeId
            };

            // Fetch price setting list based on the query conditions
            const priceSettingList = await this.priceSettingModel.fetchObjWithSelectedFields(where, ['price_type', 'price_value'], tableConstants.C2C_DRIVER_PRICE_SETTING);

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { priceSettingList: priceSettingList })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

}

module.exports = priceSettingService; // export module 