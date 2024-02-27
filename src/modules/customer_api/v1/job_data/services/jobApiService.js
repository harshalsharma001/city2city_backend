import Path from "path";
import { StatusCodes } from "http-status-codes";
import { response } from "express";

class jobApiService {
    constructor({ BaseModel, jobApiModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.jobApiModel = jobApiModel;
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
        this.baseModel = BaseModel;

    }

    /**
     *  Create job api 
     * @param {*} req category_type_id,source_location,source_latitude,source_longitude,source_floor_id,is_source_lift,destination_location,destination_longitude,destination_floor_id,is_destination_lift etc
     * @returns 
     */

    async createJob(req) {

        try {
            let userId = req.user.user_id;
            /** Get requestion query */
            const category_type_id = await this.commonHelpers.decrypt(req.body.category_type_id),
                source_location = req.body.source_location,
                source_latitude = req.body.source_latitude,
                source_longitude = req.body.source_longitude,
                source_floor_id = await this.commonHelpers.decrypt(req.body.source_floor_id),
                is_source_lift = req.body.is_source_lift,
                destination_location = req.body.destination_location,
                destination_latitude = req.body.destination_latitude,
                destination_longitude = req.body.destination_longitude,
                destination_floor_id = await this.commonHelpers.decrypt(req.body.destination_floor_id),
                is_destination_lift = req.body.is_destination_lift,
                vehicle_type_id = this.commonHelpers.decrypt(req.body.vehicle_type_id),
                availability_date = req.body.availability_date,
                availability_time = req.body.availability_time,
                estimated_time = req.body.estimated_time,
                is_packing = req.body.is_packing,
                driver_id = this.commonHelpers.decrypt(req.body.driver_id),
                category_json = req.body.category_json,
                helper_id = this.commonHelpers.decrypt(req.body.helper_id),
                add_stop = req.body.add_stop,
                amount = req.body.amount,
                source_property_type_id = this.commonHelpers.decrypt(req.body.source_property_type_id),
                destination_property_type_id = this.commonHelpers.decrypt(req.body.destination_property_type_id)


            /** Check category id */
            const fetchExistingCategoryId = await this.baseModel.fetchFirstObj({ "id": category_type_id, "parent_id": this.commonConstants.PARENTID, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_CATEGORIES);

            if (fetchExistingCategoryId == undefined) { /** If category id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')

            }

            /** Check source property type id */
            const fetchExistingSourcePropertyId = await this.baseModel.fetchFirstObj({ "id": source_property_type_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.PROPERTY_TYPES, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingSourcePropertyId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOURCE_PROPRTY_TYPE_ID_NOT_FOUND')

            }

            /** Check destination property type id */
            const fetchExistingDestinationPropertyId = await this.baseModel.fetchFirstObj({ "id": destination_property_type_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.PROPERTY_TYPES, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingDestinationPropertyId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DESTINATION_PROPRTY_TYPE_ID_NOT_FOUND')

            }

            /** Check source floor id */
            const fetchExistingSourceFloorId = await this.baseModel.fetchFirstObj({ "id": source_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingSourceFloorId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOURCE_FLOOR_ID_NOT_FOUND')

            }

            /** Check destination floor id */
            const fetchExistingDestinationFloorId = await this.baseModel.fetchFirstObj({ "id": destination_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingDestinationFloorId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DESTINATION_FLOOR_ID_NOT_FOUND')

            }

            /** Check vehicle type id */
            const fetchExistingVehicleTypeId = await this.baseModel.fetchFirstObj({ "id": vehicle_type_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_VEHICLE_INFOS);

            if (fetchExistingVehicleTypeId == undefined) {
                /** If vehicle type id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_TYPE_ID_NOT_FOUND')

            }

            /** Check helper id */
            const fetchExistingHelperId = await this.baseModel.fetchFirstObj({ "id": helper_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.HEPLERS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingHelperId == undefined) {
                /** If vehicle type id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HELPER_ID_NOT_FOUND')

            }
            /** Check driver id */
            const fetchExistingDriverId = await this.baseModel.fetchFirstObj({ "id": driver_id, "user_role": this.commonConstants.USER_TYPE.DRIVER, 'is_active': this.commonConstants.STATUS.ACTIVE, 'is_block': this.commonConstants.STATUS.UNBLOCK }, this.tableConstants.C2C_USERS);

            if (fetchExistingDriverId == undefined) {
                /** If  driver id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')

            }


            /** Check if category json is valid JSON */
            let isJson = await this.commonHelpers.isValidJson(category_json);
            /** Return response if category json is not in valid JSON format */


            if (!isJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_JSON_NOT_VALID')

            }

            /** Check category json ids valid or not */

            JSON.parse(category_json).map(async element => {

                /** Check units id in database */
                const fetchExistingUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.UNITS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingUnitrId == undefined) {
                    /** If unit id  id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNIT_ID_NOT_FOUND');
                }
                /** Check estimated unit id  */
                const fetchExistingWeightUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.estimated_weight_unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.UNITS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingWeightUnitrId == undefined) {
                    /** If  estimated unit id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ESTIMATED_WEIGHT_ID_NOT_FOUND');
                }
            });

            /**If add stop not empty then check it's  formate valid or not */
            if (req.body.add_stop != undefined) {

                /** Check if add stop json is valid JSON */
                let isAddStopJson = await this.commonHelpers.isValidJson(add_stop);

                /** Return response if add stop is not in valid JSON format */
                if (!isAddStopJson) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ADD_STOP_JSON_NOT_VALID')

                }
            }


            /** Data for insert  **/
            var insertJobData = {
                'user_id': userId,
                'category_id': category_type_id,
                'source_location': source_location,
                'source_latitude': source_latitude,
                'source_longitude': source_longitude,
                'source_property_type_id': source_property_type_id,
                'source_floor_id': source_floor_id,
                'is_source_lift': is_source_lift,
                'destination_location': destination_location,
                'destination_latitude': destination_latitude,
                'destination_longitude': destination_longitude,
                'destination_property_type_id': destination_property_type_id,
                'destination_floor_id': destination_floor_id,
                'is_destination_lift': is_destination_lift,
                'add_stop': add_stop,
                'vehicle_type_id': vehicle_type_id,
                'helper_id': helper_id,
                'availability_date': availability_date,
                'availability_time': availability_time,
                'estimated_time': estimated_time,
                'is_packing': is_packing,
                'driver_id': driver_id,
                'amount': amount,
                'items_json': category_json,
                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),


            };


            var jobData = await this.baseModel.createObj(insertJobData, this.tableConstants.C2C_TEMP_JOBS);

            if (jobData) {


                /** Get Processing Fee code  */



                /** JSON.parse(category_json).map(async element => {
 
                    Data for insert 
                     var InsertcategoriesJson = {
                         'job_id': jobData,
                         'category_id': await this.commonHelpers.decrypt(element.category_id),
                         'item_id': await this.commonHelpers.decrypt(element.item_id),
                         'quantity': element.quantity,
                         'width': element.width,
                         'height': element.height,
                         'depth': element.depth,
                         'unit': await this.commonHelpers.decrypt(element.unit_id),
                         'estimated_weight': element.estimated_weight,
                         'weight_unit': await this.commonHelpers.decrypt(element.estimated_weight_unit_id),
                         'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
 
 
                     }
                    
                     var categoriesJsons = await this.baseModel.createObj(InsertcategoriesJson, this.tableConstants.C2C_JOB_ITEMS);
 
 
                 });
                 */

                let total_amount = Number(amount) + Number("0");

                let response = {
                    temp_id: this.commonHelpers.encrypt(jobData[0]),
                    amount: amount,
                    processing_fee: "0",
                    total_amount: total_amount.toFixed(2)

                };


                /**Sucess response */
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response)


            } else {
                /** Error response */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOMETHING_WENT_WRONG')
            }

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /** Driver list */
    async driverList(req) {

        try {

            /** Get requestion body */
            const category_type_id = await this.commonHelpers.decrypt(req.query.category_type_id),
                source_location = req.query.source_location,
                source_latitude = req.query.source_latitude,
                source_longitude = req.query.source_longitude,
                source_floor_id = await this.commonHelpers.decrypt(req.query.source_floor_id),
                is_source_lift = req.query.is_source_lift,
                destination_location = req.query.destination_location,
                destination_latitude = req.query.destination_latitude,
                destination_longitude = req.query.destination_longitude,
                destination_floor_id = await this.commonHelpers.decrypt(req.query.destination_floor_id),
                is_destination_lift = req.query.is_destination_lift,
                vehicle_type_id = this.commonHelpers.decrypt(req.query.vehicle_type_id),
                availability_date = req.query.availability_date,
                availability_time = req.query.availability_time,
                estimated_time = req.query.estimated_time,
                is_packing = req.query.is_packing,
                driver_id = this.commonHelpers.decrypt(req.query.driver_id),
                category_json = req.query.category_json,
                helper_id = this.commonHelpers.decrypt(req.query.helper_id),
                add_stop = req.query.add_stop,
                amount = req.query.amount,
                source_property_type_id = this.commonHelpers.decrypt(req.query.source_property_type_id),
                destination_property_type_id = this.commonHelpers.decrypt(req.query.destination_property_type_id)


            /** Check category id */
            const fetchExistingCategoryId = await this.baseModel.fetchFirstObj({ "id": category_type_id, "parent_id": this.commonConstants.PARENTID, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_CATEGORIES);

            if (fetchExistingCategoryId == undefined) { /** If category id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')

            }

            /** Check source property type id */
            const fetchExistingSourcePropertyId = await this.baseModel.fetchFirstObj({ "id": source_property_type_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.PROPERTY_TYPES, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingSourcePropertyId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOURCE_PROPRTY_TYPE_ID_NOT_FOUND')

            }

            /** Check destination property type id */
            const fetchExistingDestinationPropertyId = await this.baseModel.fetchFirstObj({ "id": destination_property_type_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.PROPERTY_TYPES, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingDestinationPropertyId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DESTINATION_PROPRTY_TYPE_ID_NOT_FOUND')

            }

            /** Check source floor id */
            const fetchExistingSourceFloorId = await this.baseModel.fetchFirstObj({ "id": source_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingSourceFloorId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOURCE_FLOOR_ID_NOT_FOUND')

            }

            /** Check destination floor id */
            const fetchExistingDestinationFloorId = await this.baseModel.fetchFirstObj({ "id": destination_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingDestinationFloorId == undefined) {
                /** If floor id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DESTINATION_FLOOR_ID_NOT_FOUND')

            }

            /** Check vehicle type id */
            const fetchExistingVehicleTypeId = await this.baseModel.fetchFirstObj({ "id": vehicle_type_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_VEHICLE_INFOS);

            if (fetchExistingVehicleTypeId == undefined) {
                /** If vehicle type id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_TYPE_ID_NOT_FOUND')

            }

            /** Check helper id */
            const fetchExistingHelperId = await this.baseModel.fetchFirstObj({ "id": helper_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.HEPLERS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingHelperId == undefined) {
                /** If vehicle type id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HELPER_ID_NOT_FOUND')

            }
            /** Check driver id */
            const fetchExistingDriverId = await this.baseModel.fetchFirstObj({ "id": driver_id, "user_role": this.commonConstants.USER_TYPE.DRIVER, 'is_active': this.commonConstants.STATUS.ACTIVE, 'is_block': this.commonConstants.STATUS.UNBLOCK }, this.tableConstants.C2C_USERS);

            if (fetchExistingDriverId == undefined) {
                /** If  driver id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')

            }


            /** Check if category json is valid JSON */
            let isJson = await this.commonHelpers.isValidJson(category_json);
            /** Return response if category json is not in valid JSON format */


            if (!isJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_JSON_NOT_VALID')

            }

            /** Check category json ids valid or not */

            JSON.parse(category_json).map(async element => {

                /** Check units id in database */
                const fetchExistingUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.UNITS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingUnitrId == undefined) {
                    /** If unit id  id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNIT_ID_NOT_FOUND');
                }
                /** Check estimated unit id  */
                const fetchExistingWeightUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.estimated_weight_unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.UNITS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingWeightUnitrId == undefined) {
                    /** If  estimated unit id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ESTIMATED_WEIGHT_ID_NOT_FOUND');
                }
            });

            /**If add stop not empty then check it's  formate valid or not */
            if (req.query.add_stop != undefined) {

                /** Check if add stop json is valid JSON */
                let isAddStopJson = await this.commonHelpers.isValidJson(add_stop);

                /** Return response if add stop is not in valid JSON format */
                if (!isAddStopJson) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ADD_STOP_JSON_NOT_VALID')

                }
            }

            var jobData = await this.jobApiModel.getDriverList(req);
            console.log('jobDataCheck', jobData);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobData)



        } catch (error) {
            this.logger.error(error);
            return error;
        }

    }


    /** Save Job*/
    async saveJob(req) {

        let userId = req.user.user_id;


        console.log('body data', req.body);

        try {
            console.log('check');

            const temp_id = await this.commonHelpers.decrypt(req.body.temp_id),
                amount = req.body.amount;


            let fetchExistingTempId = await this.baseModel.fetchFirstObj({ "id": temp_id }, this.tableConstants.C2C_TEMP_JOBS);

            console.log('fetchExistingTempId',fetchExistingTempId);


            if (fetchExistingTempId == undefined) { /** If temp id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_TEMP_ID_NOT_FOUND')

            }
            /** Data for insert  **/
            var insertJobData = {
                'user_id': userId,
                'category_id': fetchExistingTempId.category_id,
                'source_location': fetchExistingTempId.source_location,
                'source_latitude': fetchExistingTempId.source_latitude,
                'source_longitude': fetchExistingTempId.source_longitude,
                'source_property_type_id': fetchExistingTempId.source_property_type_id,
                'source_floor_id': fetchExistingTempId.source_floor_id,
                'is_source_lift': fetchExistingTempId.is_source_lift,
                'destination_location': fetchExistingTempId.destination_location,
                'destination_latitude': fetchExistingTempId.destination_latitude,
                'destination_longitude':fetchExistingTempId. destination_longitude,
                'destination_property_type_id':fetchExistingTempId. destination_property_type_id,
                'destination_floor_id': fetchExistingTempId.destination_floor_id,
                'is_destination_lift': fetchExistingTempId.is_destination_lift,
                'add_stop': fetchExistingTempId.add_stop,
                'vehicle_type_id': fetchExistingTempId.vehicle_type_id,
                'helper_id': fetchExistingTempId.helper_id,
                'availability_date': fetchExistingTempId.availability_date,
                'availability_time': fetchExistingTempId.availability_time,
                'estimated_time': fetchExistingTempId.estimated_time,
                'is_packing': fetchExistingTempId.is_packing,
                'driver_id': fetchExistingTempId.driver_id,
                'amount': fetchExistingTempId.amount,
                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),


            };
            var jobData = await this.baseModel.createObj(insertJobData, this.tableConstants.C2C_JOBS);

            if (jobData) {

                JSON.parse(fetchExistingTempId.items_json).map(async element => {

                    /**Data for insert */
                    var InsertcategoriesJson = {
                        'job_id': jobData,
                        'category_id': await this.commonHelpers.decrypt(element.category_id),
                        'item_id': await this.commonHelpers.decrypt(element.item_id),
                        'quantity': element.quantity,
                        'width': element.width,
                        'height': element.height,
                        'depth': element.depth,
                        'unit': await this.commonHelpers.decrypt(element.unit_id),
                        'estimated_weight': element.estimated_weight,
                        'weight_unit': await this.commonHelpers.decrypt(element.estimated_weight_unit_id),
                        'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),


                    }

                    var categoriesJsons = await this.baseModel.createObj(InsertcategoriesJson, this.tableConstants.C2C_JOB_ITEMS);
                    if(categoriesJsons){

                    let fetchExistingTempId = await this.baseModel.deleteObj({ "id": temp_id }, this.tableConstants.C2C_TEMP_JOBS);
                    }




                });
                /**Sucess response */
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')


            } else {
                /** Error response */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOMETHING_WENT_WRONG')
            }


        } catch (error) {
            this.logger.error(error);
            return error;
        }

    }


}

module.exports = jobApiService; // export module 