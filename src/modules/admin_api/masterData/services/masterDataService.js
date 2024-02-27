import Path from "path";
import { StatusCodes } from "http-status-codes";

//masterData service
class masterDataService {

    constructor({ masterDataModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.masterDataModel = masterDataModel;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.Email = Email;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;

    }

    /*
   Master data List 
   @requestData request body data
   @requestHeader request header data
   */
    async masterDataList(requestData) {
        try {

            const refKey = requestData.ref_key.split(','),
                for_admin = requestData.for_admin;

            var masterData = await this.masterDataModel.fetchMasterDataList(refKey, for_admin, this.tableConstants.C2C_MASTER_DATA)

            const groupedObjects = {};

            masterData.forEach(async obj => {
                obj.id = await this.commonHelpers.encrypt(obj.id);
                const key = obj.data_ref_key;

                if (!groupedObjects[key]) {
                    groupedObjects[key] = [];
                }
                const { data_ref_key, ...updatedObj } = obj;
                groupedObjects[key].push(updatedObj);
            });

            const resultObject = groupedObjects;

            return {
                status_code: StatusCodes.OK,
                code: await this.commonHelpers.getResponseCode('SUCCESS'),
                response: resultObject
            };


        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /*
      Function to save vehicle type data
      @requestData requestFiles userData data
    */

      async saveVehicleType(requestData, userData, requestFiles) {
        try {

            console.log("requestData", requestData)
            console.log("userData", userData)
            console.log("requestFiles", requestFiles)

            return false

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

                    //Check driver vehicle exits in db or not
                    const driverVehicleData = await this.vehicleModel.fetchFirstObj(where, this.tableConstants.C2C_USER_VEHICLES, {}, whereNot);

                    if (!driverVehicleData) {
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

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

}

module.exports = masterDataService;