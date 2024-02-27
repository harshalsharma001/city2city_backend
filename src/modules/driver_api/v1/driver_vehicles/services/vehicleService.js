import { StatusCodes } from "http-status-codes";
import Path from "path";

class vehicleService {
    constructor({
        vehicleModel,
        DateTimeUtil,
        logger,
        commonHelpers,
        FileUpload,
        commonConstants,
        tableConstants
    }) {
        this.vehicleModel = vehicleModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.FileUpload = FileUpload;
        this.tableConstants = tableConstants
    }

    /*
      Function to save driver vehicle data
      @requestData requestFiles userData data
    */

    async saveVehicleData(requestData, requestFiles, userData) {
        try {

            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id,
                licence_plate_number = requestData.licence_plate_number,
                vehicle_type_id = await this.commonHelpers.decrypt(requestData.vehicle_type_id),
                vehicle_colour_id = await this.commonHelpers.decrypt(requestData.vehicle_colour_id),
                vehicle_year = requestData.vehicle_year,
                vehicle_description = requestData.vehicle_description;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Check file is empty or not 
            if (!requestFiles) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_IMAGE_REQUIRED')
            }

            // Handle file uploading
            const vehicle_image = requestFiles?.vehicle_image;

            //Checking image size 
            if (Math.round(vehicle_image.size) >= this.commonConstants.VEHICLE.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_PICTURE_SIZE_LIMIT')
            }

            /** Checking extension for vehicle image */

            const extensionName = Path.extname(vehicle_image.name).toLowerCase(),
                allowedExtention = this.commonConstants.VEHICLE.ALLOW_EXTENSIONS;

            if (!allowedExtention.includes(extensionName)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_INVALID_EXTENTION')
            }

            /** Vehicle check id */
            const vehicleCheck = await this.vehicleModel.fetchFirstObj({ 'id': vehicle_type_id, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_VEHICLE_INFOS);

            /** If vehice id not found then return error */
            if (!vehicleCheck) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            /** Check color id exist or not */
            const vehColourIdCheck = await this.vehicleModel.fetchFirstObj({ 'id': vehicle_colour_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.COLOURS }, this.tableConstants.C2C_MASTER_DATA);

            /** If vehice color id not found then return error */
            if (!vehColourIdCheck) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_COLOUR_ID')
            }

            /** Upload vehicle image **/
            const uploadVehicleImage = await this.FileUpload.uploadToS3(vehicle_image, this.commonConstants.VEHICLE.FILE_UPLOAD_PATH);

            /** If vehicle image not uploded then return error **/
            if (!uploadVehicleImage) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
            }

            /** Data for insert  **/
            const vehicleDataObj = {
                'user_id': userId,
                'licence_plate_number': licence_plate_number,
                'vehicle_type_id': vehicle_type_id,
                'colour_id': vehicle_colour_id,
                'year': vehicle_year,
                'vehicle_image': uploadVehicleImage,
                'vehicle_description': vehicle_description
            };

            //Update vehicle data
            if (requestData.driver_vehicle_id) {
                try {
                    const decodedVehicleId = this.commonHelpers.decrypt(requestData.driver_vehicle_id),
                        //Prepare query
                        whereNot = { id: decodedVehicleId },
                        where = { licence_plate_number: licence_plate_number };

                    if (!decodedVehicleId) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
                    }

                    //Check driver vehicle exits in db or not
                    const driverVehicleData = await this.vehicleModel.fetchFirstObj(where, this.tableConstants.C2C_USER_VEHICLES, {}, whereNot);

                    if (driverVehicleData) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_EXISTS_LICENCE_NUMBER')
                    }

                    //Assing updated_at in emailDataObj
                    vehicleDataObj.updated_at = currentTime;

                    //Update driver vehicle data
                    let updateResult = await this.vehicleModel.updateObj(vehicleDataObj, { id: decodedVehicleId }, this.tableConstants.C2C_USER_VEHICLES);

                    if (updateResult) {
                        // return success response
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                    } else {
                        // return success response
                        return await this.commonHelpers.prepareResponse();
                    }
                } catch (error) {
                    this.logger.error(error);
                    return error
                }
            }

            try { // Save vehicle 

                //Check licence_plate_number is unique or not
                const checkVehicleData = await this.vehicleModel.fetchObjWithSingleRecord({ "licence_plate_number": licence_plate_number }, ["id"], this.tableConstants.C2C_USER_VEHICLES);

                if (checkVehicleData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_EXISTS_LICENCE_NUMBER')
                }

                //Assing created_at in vehicleDataObj
                vehicleDataObj.created_at = currentTime;
                // Insert vehicle data
                const vehicleData = await this.vehicleModel.createObj(vehicleDataObj, this.tableConstants.C2C_USER_VEHICLES);

                if (vehicleData) {
                    // return success response
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                } 
                else {
                    // error response
                    return await this.commonHelpers.prepareResponse()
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

    /*
        Function to fetch driver vehicle data
        @userData
    */
    async getVehicleList(userData, reqQuery) {
        try {
            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                "user_id": userData.user_id,
                "is_deleted": this.commonConstants.STATUS.NOT_DELETED
            };

            let page_no = reqQuery.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = 10,
                offset = (page_no - 1) * limit;
          
            // Fetch driver vehicle list based on the query conditions
            const vehicleListData = await this.vehicleModel.getVehicleList(where, offset);
        
            //Fetch user data
            let userInfo = await this.vehicleModel.getUserData({ "id": userData.user_id });

            // Fetch total count of vehicle 
            const vehicleCount = await this.vehicleModel.getCount(this.tableConstants.C2C_USER_VEHICLES, where);
           
            //Add average_rating key 
            userInfo.average_rating = 0;

            let vehicleList = {};
            // Encrypt vehicle id
            if (vehicleListData) {
                vehicleList = vehicleListData.map((item) => ({
                    ...item,
                    // Encrypt vehicle id using commonHelpers
                    id: this.commonHelpers.encrypt(item.id)
                }));
            }

            const totalData = offset + limit;
            let loadMore = false;
            if (totalData <= vehicleCount) {
            loadMore = true;
            }
            //Add vehicle data info
            userInfo.vehicleList = vehicleList;
            userInfo.loadMore = loadMore;
            userInfo.count = vehicleCount;

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', userInfo)

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
        Function to delete driver vehicle
        @requestData request userData
        @requestData request reqParam
    */
    async deleteVehicle(userData, reqParam) {
        try {

            // Decrypt the driver_vehicle_id from the request parameters
            const driverVehicleId = this.commonHelpers.decrypt(reqParam.driver_vehicle_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching driver vehicle details
            const where = { id: driverVehicleId };

            // Fetch vehicle details from the database
            const vehicleData = await this.vehicleModel.fetchObj(where, this.tableConstants.C2C_USER_VEHICLES);

            if (vehicleData.length <= 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            // update data from db
            const deleteDriverVehicle = await this.vehicleModel.updateObj({ is_deleted: this.commonConstants.STATUS.DELETED }, where, this.tableConstants.C2C_USER_VEHICLES);

            if (deleteDriverVehicle) {
                // return success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }else{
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

}

module.exports = vehicleService; // export module 