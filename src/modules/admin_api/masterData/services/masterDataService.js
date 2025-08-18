import Path from "path";
import { StatusCodes } from "http-status-codes";

//masterData service
class masterDataService {

    constructor({ masterDataModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, VehicleInfoLib }) {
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
        this.VehicleInfoLib = VehicleInfoLib;

    }

    /*
   Master data List 
   @requestData request body data
   @requestHeader request header data
   */
    async masterDataList(requestData) {
        try {

            const refKey = requestData.ref_key.split(','),
                for_admin = requestData.for_admin,
                list_type = requestData.list_type;

            var masterData = await this.masterDataModel.fetchMasterDataList(refKey, for_admin, this.tableConstants.C2C_MASTER_DATA, list_type)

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
      Function to save/update vehicle type data
      @requestData requestFiles userData data
    */

    async saveVehicleType(requestData, userData, requestFiles) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                vehicle_name = requestData.vehicle_name,
                time = requestData.time,
                size = requestData.size,
                vehicle_description = requestData.vehicle_description;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_DOES_NOT_PERMISSION")
            }

            /** Data for insert  **/
            let vehicleDataObj = {
                'time': time,
                'size': size,
                'vehicle_description': vehicle_description,
                'vehicle_name': vehicle_name
            };

            if (!requestData.vehicle_id) {

                // Check file is empty or not 
                if (!requestFiles) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_IMAGE_REQUIRED')
                }
            }

            if (requestFiles) {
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


                /** Upload vehicle image **/
                const uploadVehicleImage = await this.FileUpload.uploadToS3(vehicle_image, this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH);

                /** If vehicle image not uploded then return error **/
                if (!uploadVehicleImage) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
                }
                vehicleDataObj.vehicle_image = uploadVehicleImage
            }
            //Update vehicle data
            if (requestData.vehicle_id) {
                try {
                    const decodedVehicleId = this.commonHelpers.decrypt(requestData.vehicle_id),
                        //Prepare query
                        whereNot = { id: decodedVehicleId },
                        where = { vehicle_name: vehicle_name };

                    if (decodedVehicleId == 0) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
                    }

                    //Check vehicle exits in db or not
                    const VehicleData = await this.masterDataModel.fetchFirstObj(where, this.tableConstants.C2C_VEHICLE_INFOS, {}, whereNot);

                    if (VehicleData) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_NAME_ALREADY_EXISTS')
                    }

                    //Assing updated_at in emailDataObj
                    vehicleDataObj.updated_at = currentTime;

                    //Update driver vehicle data
                    let updateResult = await this.masterDataModel.updateObj(vehicleDataObj, { id: decodedVehicleId }, this.tableConstants.C2C_VEHICLE_INFOS);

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

            try { // Save vehicle type

                //Assing created_at in vehicleDataObj
                vehicleDataObj.created_at = currentTime;

                //Check name is unique or not
                const checkVehicleData = await this.masterDataModel.fetchObjWithSingleRecord({ "vehicle_name": vehicle_name }, ["id"], this.tableConstants.C2C_VEHICLE_INFOS);

                if (checkVehicleData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_NAME_ALREADY_EXISTS')
                }

                // Insert vehicle data
                const vehicleData = await this.masterDataModel.createObj(vehicleDataObj, this.tableConstants.C2C_VEHICLE_INFOS);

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

    /*
       Function to fetch vehicle type data
       @userData
   */
    async vehicleTypeList(userData, req) {
        try {
            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_DOES_NOT_PERMISSION")
            }

            const list_type = req.query.list_type;

            // Fetch vehicle type list based on the query conditions
            const vehicleListData = await this.masterDataModel.getVehicleTypeList({}, list_type);

            for (let index = 0; index < vehicleListData.length; index++) {
                const element = vehicleListData[index];
                element.id = await this.commonHelpers.encrypt(element.id);

                switch (element.size) {
                    case 1:
                        element.size = "Small";
                        break;
                    case 2:
                        element.size = "Medium";
                        break;
                    case 3:
                        element.size = "Large";
                        break;
                    case 4:
                        element.size = "Extra Large";
                        break;
                    case 5:
                        element.size = "Super Large";
                        break;
                    default:
                        // Handle cases where the size is not 1-5, if necessary
                        break;
                }

            };

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { vehicleList: vehicleListData })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
        Function to delete vehicle type
        @requestData request userData
        @requestData request reqParam
    */
    async deleteVehicleType(userData, reqParam) {
        try {

            // Decrypt the vehicle_id from the request parameters
            const vehicleTypeId = this.commonHelpers.decrypt(reqParam.vehicle_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching vehicle type details
            const where = { id: vehicleTypeId };

            // Fetch vehicle type details from the database
            const vehicleData = await this.masterDataModel.fetchObj(where, this.tableConstants.C2C_VEHICLE_INFOS);

            if (vehicleData.length <= 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            // Check any job created with vehicle type id
            const jobData = await this.masterDataModel.fetchObj({ vehicle_type_id: vehicleTypeId }, this.tableConstants.C2C_JOBS);

            if (jobData.length > 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CAN_NOT_DELETED_THIS_VEHICLE_TYPE')
            }

            // Check any price setting created with vehicle type id
            const priceSetting = await this.masterDataModel.fetchObj({ vehicle_type_id: vehicleTypeId }, this.tableConstants.C2C_DRIVER_PRICE_SETTING);

            if (priceSetting.length > 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CAN_NOT_DELETED_THIS_VEHICLE_TYPE')
            }

            // Check user any vehicle add with vehicle type id
            const userVehicle = await this.masterDataModel.fetchObj({ vehicle_type_id: vehicleTypeId }, this.tableConstants.C2C_USER_VEHICLES);

            if (userVehicle.length > 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CAN_NOT_DELETED_THIS_VEHICLE_TYPE')
            }

            // Delete data from db
            const deleteVehicleType = await this.masterDataModel.deleteObj(where, this.tableConstants.C2C_VEHICLE_INFOS);

            if (deleteVehicleType) {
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

    /*
     Function to change the status of notification
     @requestData request req body
    */
    async changeVehicleStatus(requestData, userData, reqParam) {
        try {

            // Decrypt the vehicle_id from the request parameters
            const vehicleTypeId = this.commonHelpers.decrypt(reqParam.vehicle_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching vehicle type details
            const where = { id: vehicleTypeId };

            // Fetch vehicle type details from the database
            const vehicleData = await this.masterDataModel.fetchObjWithSingleRecord(where, ["is_active", "vehicle_name"], this.tableConstants.C2C_VEHICLE_INFOS);

            if (!vehicleData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            //Check if already status exits in db then return error
            if (vehicleData.is_active == requestData.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "VEHICLE_TYPE_STATUS_ALREADY_EXISTS")
            }

            // Update vehicle type status 
            let updateResult = await this.masterDataModel.updateObj({ is_active: requestData.status }, where, this.tableConstants.C2C_VEHICLE_INFOS);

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

    /*
     Function to save/update master data
     @requestData request req body
    */
    async saveMasterData(requestData, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                refKey = requestData.keyName;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_DOES_NOT_PERMISSION")
            }

            //Check key is valid or not
            const allowedKeyName = this.commonConstants.MASTER_DATA_KEY;

            // If any unexpected keys are present, return an error
            if (!allowedKeyName.includes(refKey)) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_KEY_NAME')
            }

            //Update master data
            if (requestData.master_id) {
                try {

                    const metaUpdateObj = {};
                    metaUpdateObj.value_name = requestData.name.trim();
                    metaUpdateObj.updated_at = currentTime;

                    if (refKey == 'colours') {
                        metaUpdateObj.value_code = requestData.value_code
                    }

                    if (refKey == 'floors') {

                        if (!requestData.time) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TIME_REQUIRED_TO_UPDATED_FLOOR')
                        }

                        delete metaUpdateObj.value_name;
                        metaUpdateObj.time = requestData.time
                    }

                    if (refKey == 'property_types') {

                        if (!requestData.time) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TIME_REQUIRED_TO_UPDATED_FLOOR')
                        }

                        metaUpdateObj.time = requestData.time
                    }

                    const decodedMasterDataId = this.commonHelpers.decrypt(requestData.master_id),
                        //Prepare query
                        whereNot = { id: decodedMasterDataId },
                        where = { value_name: requestData.name };

                    if (decodedMasterDataId == 0) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_MASTER_DATA_ID')
                    }

                    //Check master data  exits in db or not
                    const masterData = await this.masterDataModel.fetchFirstObj(where, this.tableConstants.C2C_MASTER_DATA, {}, whereNot);

                    if (masterData) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'MSATER_DATA_NAME_ALREADY_EXISTS')
                    }
                    // update meta on DB
                    const result = await this.masterDataModel.updateObj(metaUpdateObj, { id: decodedMasterDataId }, this.tableConstants.C2C_MASTER_DATA);

                    if (result) {
                        // Set success response
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                    }

                } catch (error) {
                    this.logger.error(error);
                    return error
                }

            }

            //Save master data
            try {

                //Get meta count
                const masterDataCount = await this.masterDataModel.getCount(this.tableConstants.C2C_MASTER_DATA, {
                    data_ref_key: refKey
                });

                const metaObj = {
                    data_ref_key: refKey,
                    value_name: requestData.name,
                    created_at: currentTime
                };

                if (refKey == 'colours') {
                    metaObj.value_code = requestData.value_code
                }

                if (refKey == 'property_types') {

                    if (!requestData.time) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'TIME_REQUIRED_TO_UPDATED_FLOOR')
                    }

                    metaObj.time = requestData.time
                }

                //Check name is unique or not
                const checkMasterData = await this.masterDataModel.fetchObjWithSingleRecord({ "value_name": requestData.name, data_ref_key: refKey }, ["id"], this.tableConstants.C2C_MASTER_DATA);

                if (checkMasterData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'MSATER_DATA_NAME_ALREADY_EXISTS')
                }

                // Inserting meta data
                const result = await this.masterDataModel.createObj(metaObj, this.tableConstants.C2C_MASTER_DATA);

                if (result) {
                    // Set success response
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

                }

            } catch (error) {
                this.logger.error(error);
                return error
            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
        Function to delete master data
        @requestData request userData
        @requestData request reqParam
    */
    async deleteMasterData(reqParam, userData) {
        try {

            // Decrypt the master_id from the request parameters
            const masterDataId = this.commonHelpers.decrypt(reqParam.master_id)

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching master data details
            const where = { id: masterDataId };

            // Fetch master data details from the database
            const masterData = await this.masterDataModel.fetchObj(where, this.tableConstants.C2C_MASTER_DATA);

            if (masterData.length <= 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_MASTER_DATA_ID')
            }

            // Check any job created with master data property_types
            if (masterData[0].data_ref_key == this.commonConstants.MASTER_DATA_TYPE.PROPERTY_TYPES) {
                const jobData = await this.masterDataModel.fetchFirstObj({ source_property_type_id: masterDataId }, this.tableConstants.C2C_JOBS, { destination_property_type_id: masterDataId });
                if (jobData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CAN_NOT_DELETED_THIS_MSATER_DATA')
                }
            }

            // Check driver vehicle add with master data colour 
            if (masterData[0].data_ref_key == this.commonConstants.MASTER_DATA_TYPE.COLOURS) {
                const userVehicle = await this.masterDataModel.fetchObj({ colour_id: masterDataId }, this.tableConstants.C2C_USER_VEHICLES);
                if (userVehicle.length > 0) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CAN_NOT_DELETED_THIS_MSATER_DATA')
                }
            }

            //Check remaing for B2B master data becasue table not created


            // Delete data from db
            const deleteMasterData = await this.masterDataModel.deleteObj(where, this.tableConstants.C2C_MASTER_DATA);

            if (deleteMasterData) {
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

    /*
     Function to change the status of master data
     @requestData request req body
    */
    async changeMasterDataStatus(requestData, userData, reqParam) {
        try {
            // Decrypt the master_id from the request parameters
            const masterId = this.commonHelpers.decrypt(reqParam.master_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching master data details
            const where = { id: masterId };

            // Fetch master data details from the database
            const masterData = await this.masterDataModel.fetchObjWithSingleRecord(where, ["is_active", "value_name", "data_ref_key"], this.tableConstants.C2C_MASTER_DATA);

            if (!masterData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_MASTER_DATA_ID')
            }

            //Check if already status exits in db then return error
            if (masterData.is_active == requestData.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "MASTER_DATA_STATUS_ALREADY_EXISTS")
            }

            // Update master data status 
            let updateResult = await this.masterDataModel.updateObj({ is_active: requestData.status }, where, this.tableConstants.C2C_MASTER_DATA);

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

      async getVehicleInfo(requestData) {
        try {
            const registrationNumber = requestData.params.registration_number;
            const vehicle_info = await this.VehicleInfoLib.getVehicleDetails(registrationNumber);

            if (vehicle_info.status) {
                // ✅ success
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', vehicle_info.data
                );
            } else {
                // ❌ failed (API error or invalid registration number)
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED', vehicle_info.data
                );
            }

        } catch (error) {
            this.logger.error(error);
            return await this.commonHelpers.prepareResponse(
                StatusCodes.INTERNAL_SERVER_ERROR,
                'ERROR',
                error.message
            );
        }
    }

}

module.exports = masterDataService;