import Path from "path";
import { StatusCodes } from "http-status-codes";
import { response } from "express";

class jobApiService {
    constructor({ BaseModel, jobApiModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, masterApiCommonService }) {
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
        this.masterApiCommonService = masterApiCommonService;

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


            if (category_type_id == this.commonConstants.CATEGORY_TYPES_ID.HOME_REMOVAL) {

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
                const fetchExistingUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.DEMENSION_UNIT, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingUnitrId == undefined) {
                    /** If unit id  id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNIT_ID_NOT_FOUND');
                }
                /** Check estimated unit id  */
                const fetchExistingWeightUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.estimated_weight_unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.WEIGHT_UNITS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingWeightUnitrId == undefined) {
                    /** If  estimated unit id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ESTIMATED_WEIGHT_ID_NOT_FOUND');
                }
            });

            /**If add stop not empty then check it's  formate valid or not */
            if (req.body.add_stop != undefined && req.body.add_stop != "") {

                /** Check if add stop json is valid JSON */
                let isAddStopJson = await this.commonHelpers.isValidJson(add_stop);

                /** Return response if add stop is not in valid JSON format */
                if (!isAddStopJson) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ADD_STOP_JSON_NOT_VALID')

                }
            }

            const categoryData = JSON.parse(category_json).map((item) => ({
                ...item,
                // Decrypt category id using commonHelpers
                category_id: this.commonHelpers.decrypt(item.category_id),
                // Decrypt item id using commonHelpers
                item_id: this.commonHelpers.decrypt(item.item_id),
                // Decrypt unit id using commonHelpers
                unit_id: this.commonHelpers.decrypt(item.unit_id),
                // Decrypt estimated weight unit id using commonHelpers
                estimated_weight_unit_id: this.commonHelpers.decrypt(item.estimated_weight_unit_id)

            }));

            /** Data for insert  **/
            var insertJobData = {
                'user_id': userId,
                'category_id': category_type_id,
                'source_location': source_location,
                'source_latitude': source_latitude,
                'source_longitude': source_longitude,
                'source_floor_id': source_floor_id,
                'is_source_lift': is_source_lift,
                'destination_location': destination_location,
                'destination_latitude': destination_latitude,
                'destination_longitude': destination_longitude,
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
                'items_json': JSON.stringify(categoryData),
                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),


            };



            /** If category type is home removal then  */
            if (category_type_id == this.commonConstants.CATEGORY_TYPES_ID.HOME_REMOVAL) {
                insertJobData.source_property_type_id = source_property_type_id,
                    insertJobData.destination_property_type_id = destination_property_type_id


            }

            //Get processing fee 
            const processingFee = await this.jobApiModel.fetchObjWithSingleRecord({ pay_mode: this.commonConstants.PAYMENT_MODE.STRIPE }, ['flat_value', 'percent_value', 'id'], this.tableConstants.C2C_SERVICE_CHARGES);

            const flatValue = processingFee.flat_value,
                percentValue = processingFee.percent_value

            //calculate processing fee
            const applyProcessingFee = (amount * (percentValue / 100)) + Number(flatValue);
            let total_amount = Number(amount) + Number(applyProcessingFee);

            // Create a JSON object
            const jsonObject = [{
                amount: amount.toFixed(2),
                processing_fee: applyProcessingFee.toFixed(2),
                total_amount: total_amount.toFixed(2),
                payment_mode: this.commonConstants.PAYMENT_MODE.STRIPE
            }];

            insertJobData.payment_summary = JSON.stringify(jsonObject)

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

                let response = {
                    temp_id: this.commonHelpers.encrypt(jobData[0]),
                    amount: amount.toFixed(2),
                    processing_fee: applyProcessingFee.toFixed(2),
                    total_amount: total_amount.toFixed(2),
                    payment_mode: this.commonConstants.PAYMENT_MODE.STRIPE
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
            const requestData = req.body;
            /** Get requestion body */
            const category_type_id = await this.commonHelpers.decrypt(requestData.category_type_id),
                source_floor_id = await this.commonHelpers.decrypt(requestData.source_floor_id),
                destination_floor_id = await this.commonHelpers.decrypt(requestData.destination_floor_id),
                vehicle_type_id = this.commonHelpers.decrypt(requestData.vehicle_type_id),
                category_json = requestData.category_json,
                helper_id = this.commonHelpers.decrypt(requestData.helper_id),
                add_stop = requestData.add_stop,
                source_property_type_id = this.commonHelpers.decrypt(requestData.source_property_type_id),
                destination_property_type_id = this.commonHelpers.decrypt(requestData.destination_property_type_id)


            /** Check category id */
            const fetchExistingCategoryId = await this.baseModel.fetchFirstObj({ "id": category_type_id, "parent_id": this.commonConstants.PARENTID, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_CATEGORIES);

            if (fetchExistingCategoryId == undefined) { /** If category id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')

            }

            if (category_type_id == this.commonConstants.CATEGORY_TYPES_ID.HOME_REMOVAL) {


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

            /** Check if category json is valid JSON */
            let isJson = await this.commonHelpers.isValidJson(category_json);
            /** Return response if category json is not in valid JSON format */


            if (!isJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_JSON_NOT_VALID')

            }

            /** Check category json ids valid or not */

            JSON.parse(category_json).map(async element => {

                /** Check units id in database */
                const fetchExistingUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.DEMENSION_UNIT, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingUnitrId == undefined) {
                    /** If unit id  id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNIT_ID_NOT_FOUND');
                }
                /** Check estimated unit id  */
                const fetchExistingWeightUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.estimated_weight_unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.WEIGHT_UNITS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingWeightUnitrId == undefined) {
                    /** If  estimated unit id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ESTIMATED_WEIGHT_ID_NOT_FOUND');
                }
            });

            /**If add stop not empty then check it's  formate valid or not */
            if (add_stop != undefined && add_stop != "") {

                /** Check if add stop json is valid JSON */
                let isAddStopJson = await this.commonHelpers.isValidJson(add_stop);

                /** Return response if add stop is not in valid JSON format */
                if (!isAddStopJson) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ADD_STOP_JSON_NOT_VALID')

                }
            }


            var jobData = await this.jobApiModel.getDriverList(requestData, requestData.id);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobData)



        } catch (error) {
            this.logger.error(error);
            return error;
        }

    }


    /** Save Job*/
    async saveJob(req) {

        let userId = req.user.user_id;

        try {
            const temp_id = await this.commonHelpers.decrypt(req.body.temp_id),
                payment_summary = req.body.payment_summary;


            let fetchExistingTempId = await this.baseModel.fetchFirstObj({ "id": temp_id }, this.tableConstants.C2C_TEMP_JOBS);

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
                'destination_longitude': fetchExistingTempId.destination_longitude,
                'destination_property_type_id': fetchExistingTempId.destination_property_type_id,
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
                'payment_summary': fetchExistingTempId.payment_summary,
                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),


            };
            var jobData = await this.baseModel.createObj(insertJobData, this.tableConstants.C2C_JOBS);

            if (jobData) {

                JSON.parse(fetchExistingTempId.items_json).map(async element => {

                    /**Data for insert */
                    var InsertcategoriesJson = {
                        'job_id': jobData,
                        'category_id': element.category_id,
                        'item_id': element.item_id,
                        'quantity': element.quantity,
                        'width': element.width,
                        'height': element.height,
                        'depth': element.depth,
                        'unit': element.unit_id,
                        'estimated_weight': element.estimated_weight,
                        'weight_unit': element.estimated_weight_unit_id,
                        'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),

                    }

                    var categoriesJsons = await this.baseModel.createObj(InsertcategoriesJson, this.tableConstants.C2C_JOB_ITEMS);

                    if (categoriesJsons) {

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

    /*
        Function to fetch job list 
        @request
    */

    async jobList(request) {
        try {
            const requestData = request.query,
                userData = request.user,
                listType = requestData.type

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.CUSTOMER) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "DRIVER_DOES_NOT_PERMISSION")
            }

            // Define query conditions when list type is pending 
            let where, whereInKey, whereInReq, offset, loadMore;
            if (listType == this.commonConstants.JOB_LIST_TYPE.PENDING) { // For pending job list
                where = {
                    user_id: userData.user_id,
                    job_status: this.commonConstants.JOB.JOB_STATUS.PENDING
                }
                whereInKey = "request_status"
                whereInReq = [this.commonConstants.JOB.REQUEST_STATUS.PENDING, this.commonConstants.JOB.REQUEST_STATUS.ACCEPT, this.commonConstants.JOB.REQUEST_STATUS.REJECT_DRIVER]
            } else if (listType == this.commonConstants.JOB_LIST_TYPE.CURRENT) { // For current job list
                where = {
                    user_id: userData.user_id,
                    job_status: this.commonConstants.JOB.JOB_STATUS.INPROGRESS,
                    request_status: this.commonConstants.JOB.REQUEST_STATUS.ACCEPT
                }
            } else { // For job history list
                where = {
                    user_id: userData.user_id,
                    request_status: this.commonConstants.JOB.REQUEST_STATUS.REJECT_CUSTOMER
                }
                whereInKey = "job_status"
                whereInReq = [this.commonConstants.JOB.JOB_STATUS.COMPLETE, this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER, this.commonConstants.JOB.JOB_STATUS.CANCLE_CUSTOMER]

                //manage pagination for job history
                let page_no = requestData.page_no;
                if (page_no <= 0 || page_no == undefined) {
                    page_no = 1;
                }

                let limit = 10;
                offset = (page_no - 1) * limit;

                // Fetch total count of job 
                const jobCount = await this.jobApiModel.getCount(this.tableConstants.C2C_JOBS, where);

                const totalData = offset + limit;
                loadMore = false;
                if (totalData <= jobCount) {
                    loadMore = true;
                }
            }

            const category_ids = requestData.category_ids;

            //Convert id's into array
            const str = category_ids != undefined && category_ids != "" ? category_ids.replace(", ", ",") : "";
            const categoryIdsArray = category_ids != undefined && category_ids != "" ? str.split(",") : "";

            const categoryArray = [];
            if (categoryIdsArray.length > 0) {
                categoryIdsArray.map(element => {
                    element = this.commonHelpers.decrypt(element)
                    categoryArray.push(element);
                });
            }

            // Fetch job list based on the query conditions
            const jobList = await this.jobApiModel.jobList(where, whereInKey, whereInReq, categoryArray, requestData.date, offset);

            let jobListData = [];
            if (jobList.length > 0) { // check category length 
                const uniqueIds = new Set();
                // Filter out duplicate objects based on the ID property
                const uniqueJobList = jobList.filter(job => {
                    if (uniqueIds.has(job.id)) {
                        // If the ID is already in the Set, return false to filter out the duplicate
                        return false;
                    } else {
                        // If the ID is not in the Set, add it and return true to keep the object
                        uniqueIds.add(job.id);
                        return true;
                    }
                });

                const [jobIds] = [[]],
                    whereKey = "job_id";

                for (const row of uniqueJobList) {
                    // Push other service is's
                    jobIds.push(row.id);
                }

                // Fetch job item based on the query conditions
                const jobItems = await this.jobApiModel.getItem(jobIds, whereKey);
                jobListData = uniqueJobList.reduce((acc, job) => {
                    let subcategory
                    const jobItem = jobItems && jobItems.filter(item => item.job_id === job.id); // Check if jobItems exists

                    const subcategoriesMap = new Map(); // Map subcategory name to innerCategory array

                    if (jobItem) {
                        for (const item of jobItem) {
                            subcategory = item.subcategory;
                            if (!subcategoriesMap.has(subcategory)) {
                                subcategoriesMap.set(subcategory, []);
                            }
                            subcategoriesMap.get(subcategory).push({ name: item.inner_sub_category }); // Add innerCategory objects
                        }
                    }

                    const category_data = {
                        subcategory: Array.from(subcategoriesMap.entries()).map(([subcategory, innerCategories]) => ({
                            name: subcategory, // Use first element's name for subcategory
                            inner_category: innerCategories, // Include all innerCategory objects
                        })),
                    };

                    acc.push({
                        ...job,
                        // Encrypt id using commonHelpers
                        id: this.commonHelpers.encrypt(job.id),
                        category_id: this.commonHelpers.encrypt(job.category_id),
                        category_data
                    });

                    return acc;
                }, []);
            }

            //For job list manage response
            if (listType == this.commonConstants.JOB_LIST_TYPE.ALL) {
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { jobList: jobListData, loadMore: loadMore })
            } else { // for other case
                // return success response
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { jobList: jobListData })
            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
        Function to fetch job details 
        @request
    */
    async jobDetail(reqParam, userData) {
        try {

            // Decrypt the job_id from the request parameters
            const jobId = this.commonHelpers.decrypt(reqParam.job_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.CUSTOMER) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "DRIVER_DOES_NOT_PERMISSION")
            }

            const where = {
                'user_id': userData.user_id,
                'id': jobId
            },
                selectedColoumm = ["source_location", "source_latitude", "source_longitude", "destination_location", "destination_latitude", "destination_longitude", "availability_date", "availability_time", "source_floor_id", "destination_floor_id",
                    "job_status", "request_status", "category_id", "source_property_type_id", "destination_property_type_id", "vehicle_type_id", "helper_id", "is_source_lift", "is_destination_lift", "estimated_time", "add_stop as stops", "driver_id", "payment_summary", "CalculateUserRating(driver_id) AS rating"];

            // Fetch job details based on the query conditions
            const jobData = await this.jobApiModel.fetchObjWithSelectedFieldsRow(where, selectedColoumm, this.tableConstants.C2C_JOBS);
            const ratingData = await this.jobApiModel.fetchObjWithSingleRecord({ customer_id: userData.user_id, job_id: jobId }, ['review'], this.tableConstants.C2C_REVIEWS_RATINGS);

            let jobDetail = jobData[0]

            // Get job item details
            if (jobDetail) {

                // Fetch master data from masterCommanService
                const metaKeys = {
                    ref_key: `${this.commonConstants.MASTER_DATA_TYPE.HEPLERS},${this.commonConstants.MASTER_DATA_TYPE.FLOORS},${this.commonConstants.MASTER_DATA_TYPE.PROPERTY_TYPES}, ${this.commonConstants.MASTER_DATA_TYPE.DEMENSION_UNIT},${this.commonConstants.MASTER_DATA_TYPE.WEIGHT_UNITS}`
                };

                // Extract response from master table
                const { response } = await this.masterApiCommonService.masterDataList(metaKeys, "", this.commonConstants.FETCH_TYPE.COUNT);

                //Get helper name
                jobDetail.helper = response.helpers.find(
                    (helpers) => helpers.id === jobDetail.helper_id
                )?.value_name;

                //Get source floor name
                jobDetail.source_floor = response.floors.find(
                    (floor) => floor.id === jobDetail.source_floor_id
                )?.value_name;

                //Get destination floor name
                jobDetail.destination_floor = response.floors.find(
                    (floor) => floor.id === jobDetail.destination_floor_id
                )?.value_name;

                //Get source property type name
                const source_property = response.property_types.find(
                    (property_types) => property_types.id === jobDetail.source_property_type_id
                );
                //Get destination property type name
                const destination_property = response.property_types.find(
                    (property_types) => property_types.id === jobDetail.destination_property_type_id
                );

                //Get source property type name
                jobDetail.source_property_type = source_property ? source_property.value_name : "";
                jobDetail.destination_property_type = destination_property ? destination_property.value_name : "";

                //Parse the stop data and payment summary
                jobDetail.stops = JSON.parse(jobDetail.stops);

                //Parse the payment data
                jobDetail.payment_summary = JSON.parse(jobDetail.payment_summary);

                //Parse the rating data
                jobDetail.rating = JSON.parse(jobDetail.rating);

                jobDetail.rating_review = ratingData != undefined ? ratingData.review : "";

                //Get category_name
                const categoryName = await this.jobApiModel.fetchObjWithSingleRecord({ id: jobDetail.category_id }, ["name as category_name"], this.tableConstants.C2C_CATEGORIES);
                //Get driver info
                const driver = await this.jobApiModel.fetchObjWithSingleRecord({ id: jobDetail.driver_id }, ["first_name", "last_name", "email", (`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/', image), image) AS profile_image`)], this.tableConstants.C2C_USERS);
                //Get vehicel Type info
                const selectedColoumm = [
                    "vehicle_name",
                    `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.VEHICLE.FILE_UPLOAD_PATH}/', vehicle_image), vehicle_image) AS vehicle_image`
                ]
                const vehicelType = await this.jobApiModel.fetchObjWithSingleRecord({ id: jobDetail.vehicle_type_id }, selectedColoumm, this.tableConstants.C2C_VEHICLE_INFOS);

                //Add category name, driver and vehicle info in job Details obj
                jobDetail.category_name = categoryName.category_name
                jobDetail.driver_vehicle = { ...driver, ...vehicelType }

                //Remove unnessary data

                delete jobDetail.source_floor_id,
                    delete jobDetail.destination_floor_id,
                    delete jobDetail.category_id,
                    delete jobDetail.source_property_type_id,
                    delete jobDetail.destination_property_type_id,
                    delete jobDetail.helper_id,
                    delete jobDetail.vehicle_type_id,
                    delete jobDetail.driver_id

                const jobItem = await this.jobApiModel.getJobItem({ job_id: jobId });

                // Get the category data
                const categoryData = {
                    subcategory: jobItem.reduce((acc, item) => {
                        const existing = acc.find(sub => sub.name === item.subcategory);
                        if (existing) {
                            existing.inner_category.push({
                                quantity: item.quantity,
                                width: item.width,
                                height: item.height,
                                depth: item.depth,
                                dimension_units: response.dimension_units.find(
                                    (dimension_units) => dimension_units.id === item.unit
                                )?.value_name,
                                estimated_weight: item.estimated_weight,
                                weight_unit: response.weight_units.find(
                                    (weight_unit) => weight_unit.id === item.weight_unit
                                )?.value_name,
                                name: item.inner_sub_category,
                            });
                        } else {
                            acc.push({
                                name: item.subcategory,
                                inner_category: [
                                    {
                                        quantity: item.quantity,
                                        width: item.width,
                                        height: item.height,
                                        depth: item.depth,
                                        dimension_units: response.dimension_units.find(
                                            (dimension_units) => dimension_units.id === item.unit
                                        )?.value_name,
                                        estimated_weight: item.estimated_weight,
                                        weight_unit: response.weight_units.find(
                                            (weight_unit) => weight_unit.id === item.weight_unit
                                        )?.value_name,
                                        name: item.inner_sub_category,
                                    },
                                ],
                            });
                        }
                        return acc;
                    }, []),
                };

                jobDetail.category_data = categoryData
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobDetail)
        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    async saveB2bEnquiry(req) {

        try {

            let category_id = this.commonHelpers.decrypt(req.body.category_id),
                checkCatData = await this.jobApiModel.fetchFirstObj({ 'id': category_id }, this.tableConstants.C2C_MASTER_DATA),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            if (!checkCatData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')
            }

            let insertData = {
                'B2B_category_id': category_id,
                'description ': req.body.description,
                'full_name ': req.body.full_name,
                'email ': req.body.email,
                'dial_code ': req.body.dial_code,
                'country_code ': req.body.country_code,
                'phone_number ': req.body.phone_number,
                'created_at ': this.DateTimeUtil.getCurrentTimeObjForDB(),
            };

            await this.jobApiModel.createObj(insertData, this.tableConstants.C2C_B2B_ENQUIRES);

            let adminMails = await this.jobApiModel.fetchObjWithSelectedFields({ 'is_active': this.commonConstants.STATUS.YES }, ['email'], this.tableConstants.C2C_ADMIN);

            let adminEmailArr = [];

            adminMails.forEach(element => {
                adminEmailArr.push(element.email)
            });

            console.log(adminEmailArr);
            /** Code for email  */
            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: adminEmailArr, // Receiver email
                subject: 'B2B Enquiry ' + process.env.APP_NAME,
                template: 'b2bEnquiry', // The name of the template file i.e support.handlebars
                context: {
                    admin: true,
                    full_name: req.body.full_name,
                    appName: process.env.APP_NAME,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    email: req.body.email,
                    description: req.body.description,
                    currentYear: currentYear,
                    nextYear: nextYear
                }
            };
            console.log(mailOptions);

            /** Send email code  */
            await this.Email.sendEmail(mailOptions).then(async (emailReturn) => {
                console.log(emailReturn);
                if (!emailReturn.status) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')
                }
            })

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    async trackJob(req) {
        try {
            let job_id = this.commonHelpers.decrypt(req.query.job_id);
            const folderPath = this.commonConstants.JOB_TRACK.FILE_UPLOAD_PATH;
            // Fetch job id from the database
            const jobDriverId = await this.jobApiModel.fetchObjWithSingleRecord({ 'id': job_id }, ["id"], this.tableConstants.C2C_JOBS);

            if (!jobDriverId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            var jobTrackList = await this.jobApiModel.fetchObjWithSelectedFields({ 'job_id': job_id }, ["id", "action", "image", "created_at"], this.tableConstants.C2C_JOB_TRACKS);

            jobTrackList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.image = element.image ? `${process.env.S3_BASE_PATH}${folderPath}/${element.image}` : null;
            });

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobTrackList);

        } catch (error) {
            this.logger.error(error)
            return error
        }

    }

    async giveReviewRating(req) {
        try {

            let rating = req.body.rating,
                review = req.body.review,
                job_id = this.commonHelpers.decrypt(req.body.job_id),
                user_id = req.user.user_id;

            // Fetch job id from the database
            const jobDriverId = await this.jobApiModel.fetchObjWithSingleRecord({ 'id': job_id }, ["id", "driver_id"], this.tableConstants.C2C_JOBS);

            if (!jobDriverId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            const ratingData = await this.jobApiModel.fetchObjWithSingleRecord({
                'job_id': job_id, 'customer_id': user_id, 'driver_id': jobDriverId.driver_id
            }, ["id"], this.tableConstants.C2C_REVIEWS_RATINGS);

            if (ratingData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_GIVEN_RATING')
            }

            let insertData = {
                "customer_id": user_id,
                "driver_id": jobDriverId.driver_id,
                "job_id": job_id,
                "review": review,
                "rating": rating,
                "created_at": this.DateTimeUtil.getCurrentTimeObjForDB()
            }

            await this.jobApiModel.createObj(insertData, this.tableConstants.C2C_REVIEWS_RATINGS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error(error);
        }
    }

}

module.exports = jobApiService; // export module 