import Path from "path";
import { StatusCodes } from "http-status-codes";
import { response } from "express";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

class commonJobService {
    constructor({ BaseModel, DateTimeUtil, passwordHash, logger, Email, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, masterApiCommonService, commonJobModel, StripeLib }) {
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.Email = Email;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.masterApiCommonService = masterApiCommonService;
        this.commonJobModel = commonJobModel;
        this.StripeLib = StripeLib;
    }

    /** Driver list */
    async driverList(req) {

        try {
            const requestData = req.body;
            /** Get requestion body */
            let category_type_id = await this.commonHelpers.decrypt(requestData.category_type_id),
                vehicle_type_id = this.commonHelpers.decrypt(requestData.vehicle_type_id),
                category_json = requestData.category_json,
                helper_id = this.commonHelpers.decrypt(requestData.helper_id),
                add_stop = requestData.add_stop,
                source_property_type_id = this.commonHelpers.decrypt(requestData.source_property_type_id),
                destination_property_type_id = this.commonHelpers.decrypt(requestData.destination_property_type_id),
                availability_date = req.body.availability_date,
                coupon_code = req.body.coupon_code;

            if (requestData.source_floor_id) {
                var source_floor_id = await this.commonHelpers.decrypt(requestData.source_floor_id)
            }
            if (requestData.destination_floor_id) {
                var destination_floor_id = await this.commonHelpers.decrypt(requestData.destination_floor_id)
            }

            /** Check category id */
            const fetchExistingCategoryId = await this.baseModel.fetchFirstObj({ "id": category_type_id, "parent_id": this.commonConstants.PARENTID, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_CATEGORIES);

            if (fetchExistingCategoryId == undefined) { /** If category id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')

            }

            if (coupon_code) {
                /** Check coupon code */
                const checkCouponCode = await this.baseModel.fetchFirstObj({ "coupon_code": coupon_code, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_COUPONS),
                    currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");
                if (!checkCouponCode || (currentDate > await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD"))) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_COUPON');
                }
            }

            if (fetchExistingCategoryId.name == this.commonConstants.CATEGORY_TYPE.HOME_REMOVAL) {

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

            if (requestData.source_floor_id) {
                /** Check source floor id */
                const fetchExistingSourceFloorId = await this.baseModel.fetchFirstObj({ "id": source_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingSourceFloorId == undefined) {
                    /** If floor id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOURCE_FLOOR_ID_NOT_FOUND')
                }
            }

            if (requestData.destination_floor_id) {
                /** Check destination floor id */
                const fetchExistingDestinationFloorId = await this.baseModel.fetchFirstObj({ "id": destination_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingDestinationFloorId == undefined) {
                    /** If floor id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DESTINATION_FLOOR_ID_NOT_FOUND')
                }
            }

            /** Check vehicle type id */
            const fetchExistingVehicleTypeId = await this.baseModel.fetchFirstObj({ "id": vehicle_type_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_VEHICLE_INFOS);

            if (fetchExistingVehicleTypeId == undefined) {
                /** If vehicle type id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_TYPE_ID_NOT_FOUND')

            }

            requestData.size = fetchExistingVehicleTypeId.size;

            /** Check helper id */
            const fetchExistingHelperId = await this.baseModel.fetchFirstObj({ "id": helper_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.HEPLERS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            if (fetchExistingHelperId == undefined) {
                /** If vehicle type id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HELPER_ID_NOT_FOUND')

            }
            requestData.helper_value_code = fetchExistingHelperId.value_code;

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

            // Get the current date
            const date = new Date(),
                checkVaibilityDate = availability_date,
                currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD")

            if (checkVaibilityDate < currentDate) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "AVAIBILITY_DATE_CAN_NOT_LESS_THAN");
            }

            if (req.user && req.user.user_role == 'admin') {
                var jobData = await this.commonJobModel.getDriverList(requestData, requestData.id, 3);
            } else {
                var jobData = await this.commonJobModel.getDriverList(requestData, requestData.id);
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobData)

        } catch (error) {
            this.logger.error(error);
            return error;
        }

    }

    /**
     *  Create job api 
     * @param {*} req category_type_id,source_location,source_latitude,source_longitude,source_floor_id,is_source_lift,destination_location,destination_longitude,destination_floor_id,is_destination_lift etc
     * @returns 
     */

    async createJob(req) {

        try {
            let userId = req.user.user_id,
                userRole = req.user.user_role;

            /** Get requestion query */

            const category_type_id = await this.commonHelpers.decrypt(req.body.category_type_id),
                source_location = req.body.source_location,
                source_city = req.body.source_city,
                source_postal_code = req.body.source_postal_code,
                source_latitude = req.body.source_latitude,
                source_longitude = req.body.source_longitude,
                is_source_lift = req.body.is_source_lift,
                destination_location = req.body.destination_location,
                destination_city = req.body.destination_city,
                destination_postal_code = req.body.destination_postal_code,
                destination_latitude = req.body.destination_latitude,
                destination_longitude = req.body.destination_longitude,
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
                customer_id = this.commonHelpers.decrypt(req.body.customer_id),
                new_amount = req.body.amount,
                source_property_type_id = this.commonHelpers.decrypt(req.body.source_property_type_id),
                destination_property_type_id = this.commonHelpers.decrypt(req.body.destination_property_type_id),
                total_distance = req.body.total_distance,
                coupon_code = req.body.coupon_code,
                commission = req.body.commission,
                custom_job = req.body.custom_job;

            let multiple_driver_id = req.body.multiple_driver_id;

            if (multiple_driver_id) {
                multiple_driver_id = req.body.multiple_driver_id.split(',')
            }

            if (req.body.source_floor_id) {
                var source_floor_id = await this.commonHelpers.decrypt(req.body.source_floor_id)
            }
            if (req.body.destination_floor_id) {
                var destination_floor_id = await this.commonHelpers.decrypt(req.body.destination_floor_id)
            }
            if (custom_job == 'true' && (!commission || !new_amount)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, !commission ? 'COMMISSION_REQUIRED' : 'JOB_AMOUNT_REQUIRED')
            }

            /** Check category id */
            const fetchExistingCategoryId = await this.baseModel.fetchFirstObj({ "id": category_type_id, "parent_id": this.commonConstants.PARENTID, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_CATEGORIES);

            if (fetchExistingCategoryId == undefined) { /** If category id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_ID_NOT_FOUND')
            }

            if (coupon_code) {
                
                /** Check coupon code */
                const checkCouponCode = await this.baseModel.fetchFirstObj({ "coupon_code": coupon_code, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_COUPONS),
                    currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");
                    
                if (!checkCouponCode || (currentDate > await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD") && checkCouponCode.coupon_category != this.commonConstants.COUPON.CATEGORY.WELCOME)) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_COUPON');
                }

                // Check coupon code used or not 
                const checkCouponCodeUsed = await this.commonJobModel.getUserJobData(userId, coupon_code)

                if(checkCouponCodeUsed) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'COUPON_ALREADY_USED');
                }
            }

            if (fetchExistingCategoryId.name == this.commonConstants.CATEGORY_TYPE.HOME_REMOVAL) {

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

            if (req.body.source_floor_id) {
                /** Check source floor id */
                const fetchExistingSourceFloorId = await this.baseModel.fetchFirstObj({ "id": source_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingSourceFloorId == undefined) {
                    /** If floor id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOURCE_FLOOR_ID_NOT_FOUND')
                }
            }

            if (req.body.destination_floor_id) {
                /** Check destination floor id */
                const fetchExistingDestinationFloorId = await this.baseModel.fetchFirstObj({ "id": destination_floor_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.FLOORS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                if (fetchExistingDestinationFloorId == undefined) {
                    /** If floor id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DESTINATION_FLOOR_ID_NOT_FOUND')
                }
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
            if (custom_job == 'true' || custom_job === true) {
                var decrypted_multiple_driver_id = [];
                for (let index = 0; index < multiple_driver_id.length; index++) {
                    let element = this.commonHelpers.decrypt(multiple_driver_id[index]);
                    decrypted_multiple_driver_id.push(element);
                }

            } else {

                const fetchExistingDriverId = await this.baseModel.fetchFirstObj({ "id": driver_id, "user_role": this.commonConstants.USER_TYPE.DRIVER, 'is_active': this.commonConstants.STATUS.ACTIVE, 'is_block': this.commonConstants.STATUS.UNBLOCK }, this.tableConstants.C2C_USERS);

                if (fetchExistingDriverId == undefined) {
                    /** If  driver id not found then return error */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
                }

            }

            /** Check if category json is valid JSON */
            let isJson = await this.commonHelpers.isValidJson(category_json);
            /** Return response if category json is not in valid JSON format */

            if (!isJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CATEGORY_JSON_NOT_VALID')
            }

            /** Check category json ids valid or not */
            const categoryArray = JSON.parse(category_json); // Parsing the category_json

            for (const element of categoryArray) {
                if (element.unit_id != "" && element.unit_id != undefined && element.unit_id != null) {
                    /** Check units id in database */
                    const fetchExistingUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.DEMENSION_UNIT, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                    if (fetchExistingUnitrId == undefined) {
                        /** If unit id  id not found then return error */
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'UNIT_ID_NOT_FOUND');
                    }
                }

                if (element.estimated_weight_unit_id != "" && element.estimated_weight_unit_id != undefined && element.estimated_weight_unit_id != null) {
                    /** Check estimated unit id  */
                    const fetchExistingWeightUnitrId = await this.baseModel.fetchFirstObj({ "id": await this.commonHelpers.decrypt(element.estimated_weight_unit_id), "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.WEIGHT_UNITS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

                    if (fetchExistingWeightUnitrId == undefined) {
                        /** If  estimated unit id not found then return error */
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ESTIMATED_WEIGHT_ID_NOT_FOUND');
                    }
                }
            }
            // Get the current date
            const date = new Date(),
                checkVaibilityDate = availability_date,
                currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD")

            if (checkVaibilityDate < currentDate) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "AVAIBILITY_DATE_CAN_NOT_LESS_THAN");
            }

            /**If add stop not empty then check it's  formate valid or not */
            if (req.body.add_stop != undefined && req.body.add_stop != "") {
                /** Check if add stop json is valid JSON */
                let isAddStopJson = await this.commonHelpers.isValidJson(add_stop);

                /** Return response if add stop is not in valid JSON format */
                if (!isAddStopJson) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ADD_STOP_JSON_NOT_VALID')
                }
            }

            for (let index = 0; index < JSON.parse(category_json).length; index++) {
                const element = JSON.parse(category_json)[index];
                if (element.is_custom_item == this.commonConstants.STATUS.YES) {

                    let checkJobItem = await this.baseModel.fetchFirstObj({ 'name': element.item_name, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_CATEGORIES);

                    if (checkJobItem) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CUSTOM__ITEM_NAME_ALREADY_EXIST')
                    }
                }

            }

            const categoryData = JSON.parse(category_json).map((item) => ({
                ...item,
                // Decrypt category id using commonHelpers
                category_id: item.category_id != undefined ? this.commonHelpers.decrypt(item.category_id) : null,
                // Decrypt item id using commonHelpers
                item_id: item.item_id != undefined ? this.commonHelpers.decrypt(item.item_id) : null,
                // Decrypt unit id using commonHelpers
                unit_id: this.commonHelpers.decrypt(item.unit_id),
                // Decrypt estimated weight unit id using commonHelpers
                estimated_weight_unit_id: this.commonHelpers.decrypt(item.estimated_weight_unit_id)


            }));

            if (custom_job != 'true' && custom_job !== true) {

                //Fetch arrival distance
                const arrivalDistance = await this.commonJobModel.getDistance(source_latitude, source_longitude, driver_id);

                // Create a Date object
                const arrDate = new Date(availability_date);

                // Get the day name
                const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                const dayName = dayNames[arrDate.getDay()];

                //Fetch avaibilty data of driver
                const avaibiltyData = await this.commonJobModel.fetchObjWithSingleRecord({ driver_id: driver_id, days: dayName }, ["time_slots"], this.tableConstants.C2C_DRIVER_AVAILABILITY);

                //Create obj
                const resObj = {
                    id: driver_id,
                    distance: arrivalDistance[0].distance,
                    time_slots: avaibiltyData.time_slots
                }
                var amount;
                if (custom_job != 'true' && custom_job !== true) {
                    const calAmount = await this.commonJobModel.driverCalculation(resObj, req.body);
                    amount = Number(calAmount);
                } else {
                    amount = new_amount;
                }

                /** Data for insert  **/
                var insertJobData = {
                    'user_id': userId,
                    'category_id': category_type_id,
                    'source_location': source_location,
                    'source_city': source_city,
                    'source_postal_code': source_postal_code,
                    'source_latitude': source_latitude,
                    'source_longitude': source_longitude,
                    'source_floor_id': source_floor_id,
                    'is_source_lift': is_source_lift,
                    'destination_location': destination_location,
                    'destination_city': destination_city,
                    'destination_postal_code': destination_postal_code,
                    'destination_latitude': destination_latitude,
                    'destination_longitude': destination_longitude,
                    'destination_floor_id': destination_floor_id,
                    'is_destination_lift': is_destination_lift,
                    'add_stop': req.body.add_stop != undefined && req.body.add_stop != "" && JSON.parse(req.body.add_stop).length > 0 ? add_stop : null,
                    'vehicle_type_id': vehicle_type_id,
                    'helper_id': helper_id,
                    'availability_date': availability_date,
                    'availability_time': availability_time,
                    'estimated_time': estimated_time,
                    'is_packing': is_packing,
                    'driver_id': driver_id,
                    'amount': amount,
                    'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                    'total_distance': total_distance,
                    'arrival_distance': arrivalDistance[0].distance
                };

                /** If category type is home removal then  */
                if (fetchExistingCategoryId.name == this.commonConstants.CATEGORY_TYPE.HOME_REMOVAL) {
                    insertJobData.source_property_type_id = source_property_type_id,
                        insertJobData.destination_property_type_id = destination_property_type_id
                }
                if (userRole == this.commonConstants.USER_TYPE.CUSTOMER) { // For customer

                    // Create a JSON object
                    var jsonObject = [{
                        amount: amount.toFixed(2), // Main amount
                        admin_commission: 0,
                        admin_commission_amount: 0.0, // Admin commission
                        processing_fee: 0.0,
                        sub_amount: 0.0, // Amount with admin commission
                        payment_mode: this.commonConstants.PAYMENT_MODE.STRIPE,
                        currency_code: this.commonConstants.CURRENCY.CODE,
                        currency_symbol: this.commonConstants.CURRENCY.SYMBOL,
                        discount: 0.0,
                        coupon_code: "",
                        coupon_code_value: ""
                    }];

                    const driverData = await this.baseModel.fetchFirstObj({ 'id': driver_id }, this.tableConstants.C2C_USERS);

                    if(driverData.commission != this.commonConstants.COMMISSION_VALUE){
                        jsonObject[0].admin_commission = driverData.commission;
                        jsonObject[0].admin_commission_amount = parseFloat((amount * driverData.commission) / 100).toFixed(2);
                    }else{
                        var adminCommissionData = await this.baseModel.fetchObjWithSingleRecord({ 'option_name': 'commission', 'option_type': 'commission', }, ['option_value'], this.tableConstants.C2C_OPTIONS);

                        jsonObject[0].admin_commission = adminCommissionData.option_value;
                        jsonObject[0].admin_commission_amount = parseFloat((amount * adminCommissionData.option_value) / 100).toFixed(2);
                    }
                    

                    let subAmount = Number(jsonObject[0].amount) + Number(jsonObject[0].admin_commission_amount);
                    jsonObject[0].sub_amount = subAmount.toFixed(2);

                    // Apply discount if coupon code is valid
                    if (coupon_code) {
                        const checkCouponCode = await this.baseModel.fetchFirstObj(
                            { "coupon_code": coupon_code, 'is_active': this.commonConstants.STATUS.ACTIVE },
                            this.tableConstants.C2C_COUPONS
                        ),
                            currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");

                        if (checkCouponCode && (currentDate < await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD"))) {
                            if (checkCouponCode.type == this.commonConstants.COUPON_TYPE_FLAT) {
                                jsonObject[0].discount = parseFloat(checkCouponCode.value).toFixed(2);
                                jsonObject[0].coupon_code = checkCouponCode.coupon_code;
                                jsonObject[0].coupon_code_value = checkCouponCode.value;
                            } else {
                                jsonObject[0].discount = parseFloat((jsonObject[0].sub_amount * checkCouponCode.value) / 100).toFixed(2);
                                jsonObject[0].coupon_code = checkCouponCode.coupon_code;
                                jsonObject[0].coupon_code_value = checkCouponCode.value;
                            }
                        }
                    }

                    // Calculate discounted amount
                    let discountedAmount = (jsonObject[0].sub_amount - jsonObject[0].discount).toFixed(2);

                    // Calculate total amount
                    let total_amount = Number(discountedAmount);
                    jsonObject[0].total_amount = total_amount.toFixed(2);
                    insertJobData.payment_summary = JSON.stringify(jsonObject)
                    insertJobData.items_json = JSON.stringify(categoryData);

                    //Check any job already exists in db or not
                    const tempData = await this.baseModel.fetchObjWithSelectedFields({ user_id: userId }, ['id'], this.tableConstants.C2C_TEMP_JOBS);

                    if (tempData.length > 0) {
                        let tempIds = [];
                        tempData.map(element => {
                            tempIds.push(element.id)
                        });

                        //Delete all existsing entry
                        await this.commonJobModel.deleteData(this.tableConstants.C2C_TEMP_JOBS, tempIds, "id");
                    }

                    const jobData = await this.baseModel.createObj(insertJobData, this.tableConstants.C2C_TEMP_JOBS);

                    if (jobData) {

                        const userDetails = await this.baseModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS);

                        if (!userDetails.stripe_customer_id) {
                            // create stripe customer id start
                            await this.StripeLib.createCustomer(userDetails.email).then(
                                async (customer) => {
                                    if (customer.id) {
                                        const updateData = {
                                            stripe_customer_id: customer.id,
                                        };
                                        await this.baseModel.updateObj(updateData, { 'id': userId }, this.tableConstants.C2C_USERS);
                                    }
                                }
                            );
                        }

                        let response = {
                            temp_id: this.commonHelpers.encrypt(jobData[0]),
                            amount: jsonObject[0].amount,
                            admin_commission: jsonObject[0].admin_commission,
                            admin_commission_amount: jsonObject[0].admin_commission_amount,
                            sub_amount: jsonObject[0].sub_amount,
                            processing_fee: jsonObject[0].processing_fee,
                            discount: jsonObject[0].discount,
                            total_amount: jsonObject[0].total_amount,
                            coupon_code: jsonObject[0].coupon_code,
                            coupon_code_value: jsonObject[0].coupon_code_value,
                            payment_mode: this.commonConstants.PAYMENT_MODE.STRIPE,
                            currency_code: this.commonConstants.CURRENCY.CODE,
                            currency_symbol: this.commonConstants.CURRENCY.SYMBOL
                        };

                        /**Sucess response */
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response)

                    } else {
                        /** Error response */
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOMETHING_WENT_WRONG')
                    }

                } else if (userRole == this.commonConstants.USER_TYPE.ADMIN) { // For admin

                    if (!customer_id) {
                        /** Error response */
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CUSTOMER_ID_REQUIRED')
                    }

                    const customerData = await this.baseModel.fetchFirstObj({ 'id': customer_id }, this.tableConstants.C2C_USERS);

                    const driverData = await this.baseModel.fetchFirstObj({ 'id': driver_id }, this.tableConstants.C2C_USERS);

                    if (!customerData) {
                        /** Error response */
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CUSTOMER_ID_INVALID')
                    }


                    // Create a JSON object
                    var jsonObjectForAdmin = [{
                        amount: amount.toFixed(2),
                        admin_commission: 0,
                        admin_commission_amount: 0.0, // Admin commission
                        sub_amount: 0.0, // Amount with admin commission
                        processing_fee: 0.0,
                        payment_mode: this.commonConstants.PAYMENT_MODE.STRIPE,
                        currency_code: this.commonConstants.CURRENCY.CODE,
                        currency_symbol: this.commonConstants.CURRENCY.SYMBOL,
                        discount: 0.0,
                        coupon_code: "",
                        coupon_code_value: ""
                    }];

                    if (custom_job == 'true' || custom_job === true) {
                        jsonObjectForAdmin[0].admin_commission = commission;
                    } else {

                    if(driverData.commission != this.commonConstants.COMMISSION_VALUE){
                        jsonObjectForAdmin[0].admin_commission = driverData.commission;
                    }else{

                        const admin_commission = await this.baseModel.fetchObjWithSingleRecord({ 'option_name': 'commission', 'option_type': 'commission', }, ['option_value'], this.tableConstants.C2C_OPTIONS);

                        jsonObjectForAdmin[0].admin_commission = admin_commission.option_value;

                         
                    }
                    jsonObjectForAdmin[0].admin_commission_amount = parseFloat((jsonObjectForAdmin[0].amount * jsonObjectForAdmin[0].admin_commission) / 100).toFixed(2);
                  
                    }
                       

                    if (custom_job == 'true' || custom_job === true) {
                        jsonObjectForAdmin[0].amount = Number(jsonObjectForAdmin[0].amount) - Number(jsonObjectForAdmin[0].admin_commission_amount);
                    }

                    let subAmount = Number(jsonObjectForAdmin[0].amount) + Number(jsonObjectForAdmin[0].admin_commission_amount);
                    jsonObjectForAdmin[0].sub_amount = subAmount.toFixed(2);

                    if (coupon_code) {
                        const checkCouponCode = await this.baseModel.fetchFirstObj({ "coupon_code": coupon_code, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_COUPONS),
                            currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");
                        if (checkCouponCode && (currentDate < await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD"))) {
                            if (checkCouponCode.type == this.commonConstants.COUPON_TYPE_FLAT) {
                                jsonObjectForAdmin[0].discount = parseFloat(checkCouponCode.value)
                                jsonObjectForAdmin[0].coupon_code = checkCouponCode.coupon_code
                                jsonObjectForAdmin[0].coupon_code_value = checkCouponCode.value
                            } else {
                                jsonObjectForAdmin[0].discount = parseFloat((jsonObjectForAdmin[0].sub_amount * checkCouponCode.value) / 100)
                                jsonObjectForAdmin[0].coupon_code = checkCouponCode.coupon_code
                                jsonObjectForAdmin[0].coupon_code_value = checkCouponCode.value
                            }
                        }
                    }

                    jsonObjectForAdmin[0].total_amount = ((parseFloat(jsonObjectForAdmin[0].sub_amount - jsonObjectForAdmin[0].discount)).toFixed(2));

                    insertJobData.payment_summary = JSON.stringify(jsonObjectForAdmin)
                    insertJobData.is_admin_created = this.commonConstants.STATUS.YES;
                    insertJobData.user_id = customer_id;
                    insertJobData.payment_status = this.commonConstants.JOB.PAYMENT_STATUS.COMPLETE;
                    const jobData = await this.baseModel.createObj(insertJobData, this.tableConstants.C2C_JOBS);

                    if (jobData) {

                        categoryData.map(async element => {

                            const subCategories = await this.baseModel.fetchObjWithSingleRecord({ "id": element.category_id }, ["name"], this.tableConstants.C2C_CATEGORIES);

                            const subInnerCategories = await this.baseModel.fetchObjWithSingleRecord({ "id": element.item_id }, ["name"], this.tableConstants.C2C_CATEGORIES);

                            /**Data for insert */
                            const InsertcategoriesJson = {
                                'job_id': jobData[0],
                                'category_id': element.category_id != "" & element.category_id != 0 ? element.category_id : null,
                                'item_id': element.item_id != "" & element.item_id != 0 ? element.category_id : null,
                                'is_custom_item': element.is_custom_item,
                                'category_name': subCategories != undefined ? subCategories.name : null,
                                'item_name': subInnerCategories != undefined ? subInnerCategories.name : element.item_name,
                                'quantity': element.quantity,
                                'width': element.width != "" & element.width != undefined ? element.width : null,
                                'height': element.height != "" & element.height != undefined ? element.height : null,
                                'depth': element.depth != "" & element.depth != undefined ? element.depth : null,
                                'unit': element.unit_id != "" & element.unit_id != 0 ? element.unit_id : null,
                                'estimated_weight': element.estimated_weight != "" & element.estimated_weight != undefined ? element.estimated_weight : null,
                                'weight_unit': element.estimated_weight_unit_id != "" & element.estimated_weight_unit_id != 0 ? element.estimated_weight_unit_id : null,
                                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                            }

                            await this.baseModel.createObj(InsertcategoriesJson, this.tableConstants.C2C_JOB_ITEMS);

                        });

                        //send notification
                        let userData = await this.baseModel.fetchFirstObj({ id: userId }, this.tableConstants.C2C_ADMIN);

                        var notificationData = {
                            "sender_id": userId,
                            "receiver_id": driver_id,
                            "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                            "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                            "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                            "type_id": jobData,
                            "title": "Job offer",
                            "action": "job_offer",
                            "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_OFFER")}`,
                        }
                        await this.commonHelpers.setNotification(notificationData);

                        var notificationData = {
                            "sender_id": userId,
                            "receiver_id": customer_id,
                            "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                            "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                            "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                            "type_id": jobData,
                            "title": "Job created",
                            "action": "job_created",
                            "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_ADMIN_JOB_FOR_CUSTOMER")}`,
                        }
                        await this.commonHelpers.setNotification(notificationData);

                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                    }
                } else {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_DOES_NOT_PERMISSION')
                }

            }
            else {

                for (let index = 0; index < decrypted_multiple_driver_id.length; index++) {
                    const element = decrypted_multiple_driver_id[index];
                    //Fetch arrival distance
                    var arrivalDistance = await this.commonJobModel.getDistance(source_latitude, source_longitude, element);

                    // Create a Date object
                    var arrDate = new Date(availability_date);

                    // Get the day name
                    var dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    var dayName = dayNames[arrDate.getDay()];

                    //Fetch avaibilty data of driver
                    var avaibiltyData = await this.commonJobModel.fetchObjWithSingleRecord({ driver_id: element, days: dayName }, ["time_slots"], this.tableConstants.C2C_DRIVER_AVAILABILITY);

                    //Create obj
                    var resObj = {
                        id: element,
                        distance: arrivalDistance[0].distance,
                        time_slots: avaibiltyData.time_slots
                    }
                    var amount;
                    if (custom_job != 'true' && custom_job !== true) {
                        var calAmount = await this.commonJobModel.driverCalculation(resObj, req.body);
                        amount = Number(calAmount);
                    } else {
                        amount = new_amount;
                    }

                }

                /** Data for insert  **/
                var insertJobData = {
                    'user_id': userId,
                    'category_id': category_type_id,
                    'source_location': source_location,
                    'source_city': source_city,
                    'source_postal_code': source_postal_code,
                    'source_latitude': source_latitude,
                    'source_longitude': source_longitude,
                    'source_floor_id': source_floor_id,
                    'is_source_lift': is_source_lift,
                    'destination_location': destination_location,
                    'destination_city': destination_city,
                    'destination_postal_code': destination_postal_code,
                    'destination_latitude': destination_latitude,
                    'destination_longitude': destination_longitude,
                    'destination_floor_id': destination_floor_id,
                    'is_destination_lift': is_destination_lift,
                    'add_stop': req.body.add_stop != undefined && req.body.add_stop != "" && JSON.parse(req.body.add_stop).length > 0 ? add_stop : null,
                    'vehicle_type_id': vehicle_type_id,
                    'helper_id': helper_id,
                    'availability_date': availability_date,
                    'availability_time': availability_time,
                    'estimated_time': estimated_time,
                    'is_packing': is_packing,
                    'driver_id': null,
                    'amount': amount,
                    'payment_status': this.commonConstants.JOB.PAYMENT_STATUS.COMPLETE,
                    'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                    'total_distance': total_distance,
                    'arrival_distance': arrivalDistance[0].distance
                };

                /** If category type is home removal then  */
                if (fetchExistingCategoryId.name == this.commonConstants.CATEGORY_TYPE.HOME_REMOVAL) {
                    insertJobData.source_property_type_id = source_property_type_id,
                        insertJobData.destination_property_type_id = destination_property_type_id
                }

                if (userRole == this.commonConstants.USER_TYPE.ADMIN) { // For admin

                    if (!customer_id) {
                        /** Error response */
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CUSTOMER_ID_REQUIRED')
                    }

                    const customerData = await this.baseModel.fetchFirstObj({ 'id': customer_id }, this.tableConstants.C2C_USERS);

                    const driverData = await this.baseModel.fetchFirstObj({ 'id': driver_id }, this.tableConstants.C2C_USERS);


                    if (!customerData) {
                        /** Error response */
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CUSTOMER_ID_INVALID')
                    }

                    // Create a JSON object
                    var jsonObjectForAdmin = [{
                        amount: amount.toFixed(2),
                        admin_commission: 0,
                        admin_commission_amount: 0.0, // Admin commission
                        sub_amount: 0.0, // Amount with admin commission
                        processing_fee: 0.0,
                        payment_mode: this.commonConstants.PAYMENT_MODE.STRIPE,
                        currency_code: this.commonConstants.CURRENCY.CODE,
                        currency_symbol: this.commonConstants.CURRENCY.SYMBOL,
                        discount: 0.0,
                        coupon_code: "",
                        coupon_code_value: ""
                    }];

                    if (custom_job == 'true' || custom_job === true) {
                        jsonObjectForAdmin[0].admin_commission = commission;
                    } else {
                        if(driverData.commission != this.commonConstants.COMMISSION_VALUE){
                            jsonObjectForAdmin[0].admin_commission = driverData.commission;
                        }else{
                            const admin_commission = await this.baseModel.fetchObjWithSingleRecord({ 'option_name': 'commission', 'option_type': 'commission', }, ['option_value'], this.tableConstants.C2C_OPTIONS);

                            jsonObjectForAdmin[0].admin_commission = admin_commission.option_value;
                        }
                       
                    }

                    jsonObjectForAdmin[0].admin_commission_amount = parseFloat((jsonObjectForAdmin[0].amount * jsonObjectForAdmin[0].admin_commission) / 100).toFixed(2);

                    if (custom_job == 'true' || custom_job === true) {
                        jsonObjectForAdmin[0].amount = Number(jsonObjectForAdmin[0].amount) - Number(jsonObjectForAdmin[0].admin_commission_amount);
                        insertJobData.amount = jsonObjectForAdmin[0].amount;
                    }

                    let subAmount = Number(jsonObjectForAdmin[0].amount) + Number(jsonObjectForAdmin[0].admin_commission_amount);
                    jsonObjectForAdmin[0].sub_amount = subAmount.toFixed(2);

                    if (coupon_code) {
                        const checkCouponCode = await this.baseModel.fetchFirstObj({ "coupon_code": coupon_code, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_COUPONS),
                            currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");
                        if (checkCouponCode && (currentDate < await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD"))) {
                            if (checkCouponCode.type == this.commonConstants.COUPON_TYPE_FLAT) {
                                jsonObjectForAdmin[0].discount = parseFloat(checkCouponCode.value)
                                jsonObjectForAdmin[0].coupon_code = checkCouponCode.coupon_code
                                jsonObjectForAdmin[0].coupon_code_value = checkCouponCode.value
                            } else {
                                jsonObjectForAdmin[0].discount = parseFloat((jsonObjectForAdmin[0].sub_amount * checkCouponCode.value) / 100)
                                jsonObjectForAdmin[0].coupon_code = checkCouponCode.coupon_code
                                jsonObjectForAdmin[0].coupon_code_value = checkCouponCode.value
                            }
                        }
                    }

                    jsonObjectForAdmin[0].total_amount = ((parseFloat(jsonObjectForAdmin[0].sub_amount - jsonObjectForAdmin[0].discount)).toFixed(2));

                    insertJobData.payment_summary = JSON.stringify(jsonObjectForAdmin)
                    insertJobData.is_admin_created = this.commonConstants.STATUS.YES;
                    insertJobData.user_id = customer_id;
                    const jobData = await this.baseModel.createObj(insertJobData, this.tableConstants.C2C_JOBS);

                    if (jobData) {
                        for (let index = 0; index < decrypted_multiple_driver_id.length; index++) {
                            const element = decrypted_multiple_driver_id[index];
                            await this.baseModel.createObj({ 'job_id': jobData[0], 'driver_id': element }, this.tableConstants.C2C_JOB_ASSIGNMENTS)
                        }
                        categoryData.map(async element => {

                            const subCategories = await this.baseModel.fetchObjWithSingleRecord({ "id": element.category_id }, ["name"], this.tableConstants.C2C_CATEGORIES);

                            const subInnerCategories = await this.baseModel.fetchObjWithSingleRecord({ "id": element.item_id }, ["name"], this.tableConstants.C2C_CATEGORIES);

                            /**Data for insert */
                            const InsertcategoriesJson = {
                                'job_id': jobData[0],
                                'category_id': element.category_id != "" & element.category_id != 0 ? element.category_id : null,
                                'item_id': element.item_id != "" & element.item_id != 0 ? element.category_id : null,
                                'is_custom_item': element.is_custom_item,
                                'category_name': subCategories != undefined ? subCategories.name : null,
                                'item_name': subInnerCategories != undefined ? subInnerCategories.name : element.item_name,
                                'quantity': element.quantity,
                                'width': element.width != "" & element.width != undefined ? element.width : null,
                                'height': element.height != "" & element.height != undefined ? element.height : null,
                                'depth': element.depth != "" & element.depth != undefined ? element.depth : null,
                                'unit': element.unit_id != "" & element.unit_id != 0 ? element.unit_id : null,
                                'estimated_weight': element.estimated_weight != "" & element.estimated_weight != undefined ? element.estimated_weight : null,
                                'weight_unit': element.estimated_weight_unit_id != "" & element.estimated_weight_unit_id != 0 ? element.estimated_weight_unit_id : null,
                                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                            }

                            await this.baseModel.createObj(InsertcategoriesJson, this.tableConstants.C2C_JOB_ITEMS);

                        });

                        //send notification
                        let userData = await this.baseModel.fetchFirstObj({ id: userId }, this.tableConstants.C2C_ADMIN);

                        for (let index = 0; index < decrypted_multiple_driver_id.length; index++) {
                            const element = decrypted_multiple_driver_id[index];

                            var notificationData = {
                                "sender_id": userId,
                                "receiver_id": element,
                                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                                "type_id": jobData,
                                "title": "Job offer",
                                "action": "job_offer",
                                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_OFFER")}`,
                            }
                            await this.commonHelpers.setNotification(notificationData);

                        }

                        var notificationData = {
                            "sender_id": userId,
                            "receiver_id": customer_id,
                            "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                            "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                            "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                            "type_id": jobData,
                            "title": "Job created",
                            "action": "job_created",
                            "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_ADMIN_JOB_FOR_CUSTOMER")}`,
                        }
                        await this.commonHelpers.setNotification(notificationData);

                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                    }
                } else {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_DOES_NOT_PERMISSION')
                }

            }
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

export default commonJobService; // export module 