import Path from "path";
import { StatusCodes } from "http-status-codes";
import { response } from "express";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

class jobApiService {
    constructor({ BaseModel, jobApiModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, masterApiCommonService, StripeLib,commonJobModel }) {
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
        this.StripeLib = StripeLib;
        this.commonJobModel = commonJobModel;

    }

    /**
     *  Create job api 
     * @param {*} req category_type_id,source_location,source_latitude,source_longitude,source_floor_id,is_source_lift,destination_location,destination_longitude,destination_floor_id,is_destination_lift etc
     * @returns 
     */

    /** Save Job*/
    async saveJob(req) {

        let userId = req.user.user_id;

        try {
            const temp_id = await this.commonHelpers.decrypt(req.body.temp_id),
                intent_id = req.body.payment_intent_id,
                payment_summary = JSON.parse(req.body.payment_summery),
                paymentResult = await this.StripeLib.retrivePaymentIntents(intent_id),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            let fetchExistingTempId = await this.baseModel.fetchFirstObj({ "id": temp_id }, this.tableConstants.C2C_TEMP_JOBS);

            if (fetchExistingTempId == undefined) { /** If temp id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_TEMP_ID_NOT_FOUND')

            }

            //Check payment intent already exists in db or not
            let fetchData = await this.baseModel.fetchFirstObj({ "payment_intent": intent_id }, this.tableConstants.C2C_JOBS);
            const payment_json = JSON.parse(fetchExistingTempId.payment_summary);

            if (fetchData) { /** If temp id not found then return error */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PAYMENT_INTENT_ID_ALREADY')
            }

            if (!paymentResult.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_INTENT_ID");
            }

            // converting cent to doller
            const amountFromStripe = (paymentResult.data.amount / 100);

            // checking valid amount
            if (amountFromStripe != payment_json[0].total_amount) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_TOTAL_AMOUNT");
            }

            // Check if payment confirmed or not.
            if (paymentResult.data.status != this.commonConstants.PAYMENT_STATUS_SUCCEEDED) {
                // If payment not confirmed then return from here
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "PAYMENT_NOT_CONFIRMED");
            }

            /** Data for insert  **/
            var insertJobData = {
                'user_id': userId,
                'category_id': fetchExistingTempId.category_id,
                'source_location': fetchExistingTempId.source_location,
                'source_city': fetchExistingTempId.source_city,
                'source_postal_code': fetchExistingTempId.source_postal_code,
                'source_latitude': parseFloat(fetchExistingTempId.source_latitude),
                'source_longitude': parseFloat(fetchExistingTempId.source_longitude),
                'source_property_type_id': fetchExistingTempId.source_property_type_id,
                'source_floor_id': fetchExistingTempId.source_floor_id,
                'is_source_lift': fetchExistingTempId.is_source_lift,
                'destination_location': fetchExistingTempId.destination_location,
                'destination_city': fetchExistingTempId.destination_city,
                'destination_postal_code': fetchExistingTempId.destination_postal_code,
                'destination_latitude': parseFloat(fetchExistingTempId.destination_latitude),
                'destination_longitude': parseFloat(fetchExistingTempId.destination_longitude),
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
                'amount': payment_json[0].total_amount,
                'payment_summary': fetchExistingTempId.payment_summary,
                'payment_intent': intent_id,
                'payment_json': paymentResult,
                'payment_status': this.commonConstants.JOB.PAYMENT_STATUS.COMPLETE,
                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                'total_distance': fetchExistingTempId.total_distance,
                'arrival_distance': fetchExistingTempId.arrival_distance

            };

            var jobData = await this.baseModel.createObj(insertJobData, this.tableConstants.C2C_JOBS);

            if (jobData) {

                JSON.parse(fetchExistingTempId.items_json).map(async element => {

                    const subCategories = await this.jobApiModel.fetchObjWithSingleRecord({ "id": element.category_id }, ["name"], this.tableConstants.C2C_CATEGORIES);

                    const subInnerCategories = await this.jobApiModel.fetchObjWithSingleRecord({ "id": element.item_id }, ["name"], this.tableConstants.C2C_CATEGORIES);

                    /**Data for insert */
                    var InsertcategoriesJson = {
                        'job_id': jobData,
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

                    var categoriesJsons = await this.baseModel.createObj(InsertcategoriesJson, this.tableConstants.C2C_JOB_ITEMS);

                    if (categoriesJsons) {

                        let fetchExistingTempId = await this.baseModel.deleteObj({ "id": temp_id }, this.tableConstants.C2C_TEMP_JOBS);
                    }

                });

                let userData = await this.baseModel.fetchFirstObj({ id: userId }, this.tableConstants.C2C_USERS);

                insertJobData.payment_summary = JSON.parse(insertJobData.payment_summary)
                var notificationData = {
                    "sender_id": userId,
                    "receiver_id": fetchExistingTempId.driver_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobData,
                    "title": "Job offer",
                    "action": "job_offer",
                    "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_OFFER")}`,
                }
                await this.commonHelpers.setNotification(notificationData);

                let adminDetail = await this.baseModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                var notificationData = {
                    "sender_id": userId,
                    "receiver_id": adminDetail.id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobData,
                    "title": "New job created",
                    "action": "new_job_created",
                    "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_NEW_JOB_CREATED")}`,
                }
                await this.commonHelpers.setNotification(notificationData);

                //Get driver info
                const recieverData = await this.jobApiModel.fetchObjWithSingleRecord({ id: fetchExistingTempId.driver_id }, ["first_name", "last_name", "email", "image"], this.tableConstants.C2C_USERS);

                //Get vehicel Type info
                const selectedColoumm = [
                    "vehicle_name",
                    "vehicle_description",
                    `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH}/', vehicle_image), vehicle_image) AS vehicle_image`
                ]
                const vehicelType = await this.jobApiModel.fetchObjWithSingleRecord({ id: insertJobData.vehicle_type_id }, selectedColoumm, this.tableConstants.C2C_VEHICLE_INFOS);

                insertJobData.availability_date = await this.DateTimeUtil.changeFormat(insertJobData.availability_date, "YYYY-MM-DD");

                var driver_image = recieverData.image == null ? `${this.folderConstants.DEFAULT.USERS_DEFAULT_IMAGE}` : `${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/${recieverData.image}`,
                    customer_image = userData.image == null ? `${this.folderConstants.DEFAULT.USERS_DEFAULT_IMAGE}` : `${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/${userData.image}`;

                /** Code for email **/
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: recieverData.email, // Receiver email
                    subject: 'Job detail ' + process.env.APP_NAME,
                    template: 'jobDetail', // The name of the template file i.e jobDetail.handlebars
                    context: {
                        driverDetail: recieverData,
                        driver_image: driver_image,
                        customer_image: customer_image,
                        customerDetail: userData,
                        appName: process.env.APP_NAME,
                        logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                        adminBaseUrl: `${process.env.ASSETS_URL_BASE}/`,
                        jobData: insertJobData,
                        payment_summary: insertJobData.payment_summary[0],
                        vehicelType: vehicelType,
                        currentYear: currentYear,
                        nextYear: nextYear
                    }
                };
                /** Send email code for driver */
                await this.Email.sendEmail(mailOptions).then(async (emailReturn) => {
                    if (!emailReturn.status) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')
                    }
                })

                mailOptions.to = userData.email
                mailOptions.template = 'customerJob'

                /** Send email code for customer */
                await this.Email.sendEmail(mailOptions).then(async (emailReturn) => {
                    if (!emailReturn.status) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')
                    }
                })


                /**Success response */
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { 'id': this.commonHelpers.encrypt(jobData) })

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
                listType = requestData.type,
                filter_by_start_date = requestData.filter_by_start_date,
                filter_by_end_date = requestData.filter_by_end_date;
            let limit = this.commonConstants.LIST_LIMIT;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.CUSTOMER) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "DRIVER_DOES_NOT_PERMISSION")
            }

            // Define query conditions when list type is pending 
            let where, whereInKey, whereInReq, offset, loadMore, orWhere, andWhere, otherWhere;
            if (listType == this.commonConstants.JOB_LIST_TYPE.PENDING) { // For pending job list
                where = {
                    user_id: userData.user_id,
                    job_status: this.commonConstants.JOB.JOB_STATUS.PENDING
                }
                otherWhere = {
                    user_id: userData.user_id,
                    job_status: this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER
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
                    user_id: userData.user_id
                },
                    // andWhere = {
                    //     request_status: this.commonConstants.JOB.REQUEST_STATUS.ACCEPT
                    // },
                    // orWhere = {
                    //     request_status: this.commonConstants.JOB.REQUEST_STATUS.REJECT_CUSTOMER
                    // }
                    whereInKey = "job_status"
                whereInReq = [this.commonConstants.JOB.JOB_STATUS.COMPLETE, this.commonConstants.JOB.JOB_STATUS.CANCLE_CUSTOMER, this.commonConstants.JOB.JOB_STATUS.CANCLE_BY_ADMIN]

                //manage pagination for job history
                let page_no = requestData.page_no;
                if (page_no <= 0 || page_no == undefined) {
                    page_no = 1;
                }

                offset = (page_no - 1) * limit;

                // Fetch total count of job 
                // const jobCount = await this.jobApiModel.getCount(this.tableConstants.C2C_JOBS, where);
                const jobCount = await this.jobApiModel.jobListCount(where, otherWhere, whereInKey, whereInReq, categoryArray, requestData.date, filter_by_start_date, filter_by_end_date, search_query, andWhere, orWhere);

                const totalData = offset + limit;
                loadMore = false;
                if (totalData < jobCount) {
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

            if (requestData.search != "" && requestData.search != undefined) {
                var search_value = requestData.search.trim();
                var search_query = `
                        (source_location LIKE '%${search_value}%' OR destination_location LIKE '%${search_value}%')`;
            } else {
                var search_query = "";
            }

            // Fetch job list based on the query conditions
            const jobList = await this.jobApiModel.jobList(where, otherWhere, whereInKey, whereInReq, categoryArray, requestData.date, filter_by_start_date, filter_by_end_date, offset, search_query, andWhere, orWhere, listType, limit);

            // Process job list data
            const jobListData = await Promise.all(jobList.map(async job => {
                const items = await this.jobApiModel.getItemData([job.id], "job_id");

                return {
                    ...job,
                    amount: job.amount.toFixed(2),
                    id: this.commonHelpers.encrypt(job.id),
                    category_id: this.commonHelpers.encrypt(job.category_id),
                    items: items.map(item => ({
                        sub_category: item.subcategory,
                        item: item.item,
                        is_custom_item: item.is_custom_item,
                        quantity: item.quantity
                    }))
                };
            }));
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
            const folderPath = this.commonConstants.JOB_TRACK.FILE_UPLOAD_PATH;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.CUSTOMER) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "DRIVER_DOES_NOT_PERMISSION")
            }

            const where = {
                'user_id': userData.user_id,
                'id': jobId
            },
                selectedColoumm = ["source_location", "source_latitude", "source_longitude", "source_city", "source_postal_code", "destination_location", "destination_latitude", "destination_longitude", "destination_city", "destination_postal_code", "new_location", "new_latitude", "new_longitude", "availability_date", "availability_time", "source_floor_id", "destination_floor_id", "job_status", "request_status", "ROUND(amount, 2) as amount", "category_id", "source_property_type_id", "destination_property_type_id", "vehicle_type_id", "helper_id", "is_source_lift", "is_destination_lift", "payment_status", "total_distance", "estimated_time", "add_stop as stops", "driver_id", "payment_summary", "CalculateUserRating(driver_id) AS rating"];

            // Fetch job details based on the query conditions
            const jobData = await this.jobApiModel.fetchObjWithSelectedFieldsRow(where, selectedColoumm, this.tableConstants.C2C_JOBS);
            const ratingData = await this.jobApiModel.fetchObjWithSingleRecord({ customer_id: userData.user_id, job_id: jobId }, ['rating', 'review'], this.tableConstants.C2C_REVIEWS_RATINGS);
            const Itemimages = await this.jobApiModel.fetchObjWithSelectedFieldsRow({ job_id: jobId }, ["action", "image"], this.tableConstants.C2C_JOB_TRACKS);

            Itemimages.forEach(element => {
                if (element.image) {
                    element.image = JSON.parse(element.image);
                    element.image.forEach((e, i) => {
                        element.image[i] = element.image[i] ? `${process.env.S3_BASE_PATH}${folderPath}/${element.image[i]}` : null;
                    });
                }
            });

            const filteredImages = Itemimages.reduce((acc, item) => {
                if (item.action === this.commonConstants.JOB_TRACK_ACTION.PICKUP || item.action === this.commonConstants.JOB_TRACK_ACTION.DELIVERED) {
                    acc[item.action] = item;
                }
                return acc;
            }, {});

            const pickupImage = Itemimages.length > 0 && filteredImages.pickup ? filteredImages.pickup.image : null;
            const deliveredImage = Itemimages.length > 0 && filteredImages.delivered ? filteredImages.delivered.image : null;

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

                // Get source floor code
                var source_floor_code = response.floors.find(
                    (floor) => floor.id === jobDetail.source_floor_id
                )?.value_code;

                //Get destination floor name
                jobDetail.destination_floor = response.floors.find(
                    (floor) => floor.id === jobDetail.destination_floor_id
                )?.value_name;

                // Get destination floor code
                var destination_floor_code = response.floors.find(
                    (floor) => floor.id === jobDetail.destination_floor_id
                )?.value_code;

                jobDetail.floors = Number(!source_floor_code ? 0 : source_floor_code) + Number(!destination_floor_code ? 0 : destination_floor_code);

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

                jobDetail.amount = jobDetail.amount.toFixed(2);

                //Parse the rating data
                jobDetail.rating = JSON.parse(jobDetail.rating);

                jobDetail.rating_review = ratingData != undefined ? ratingData : {};

                //pickup and delivered image
                jobDetail.pickup_image = pickupImage;
                jobDetail.delivered_image = deliveredImage;

                var stop_images = await this.jobApiModel.fetchObjWithSelectedFields({ job_id: jobId, type: this.commonConstants.STOP_TYPE.RESUME }, ['stop_number', 'image'], this.tableConstants.C2C_JOB_TRACKS)
                //Remove unnessary data
                jobDetail.stop_images = stop_images;

                jobDetail.stop_images.forEach(element => {
                    if (element.image) {
                        element.image = JSON.parse(element.image);
                        element.image.forEach((e, i) => {
                            element.image[i] = element.image[i] ? `${process.env.S3_BASE_PATH}${folderPath}/${element.image[i]}` : null;
                        });
                    }
                });

                //Get category_name
                const categoryName = await this.jobApiModel.fetchObjWithSingleRecord({ id: jobDetail.category_id }, ["name as category_name"], this.tableConstants.C2C_CATEGORIES);
                //Get driver info
                const driver = await this.jobApiModel.fetchObjWithSingleRecord({ id: jobDetail.driver_id }, ["first_name", "last_name", "email", "dial_code", "phone_number", (`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/', image), image) AS profile_image`)], this.tableConstants.C2C_USERS);
                //Get vehicel Type info
                const selectedColoumm = [
                    "vehicle_name",
                    `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH}/', vehicle_image), vehicle_image) AS vehicle_image`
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
                    delete jobDetail.vehicle_type_id;

                const itemsData = await this.jobApiModel.getItemData([jobId], "job_id");

                const items = itemsData.map((item) => {
                    const { unit, ...rest } = item; // Destructure the unit key and spread the rest of the properties into a new object
                    return {
                        ...rest,
                        dimension_units: response.dimension_units.find(
                            (dimension_units) => dimension_units.id === item.unit
                        )?.value_name || null,
                        weight_unit: response.weight_units.find(
                            (weight_unit) => weight_unit.id === item.weight_unit
                        )?.value_name || null
                    };
                });

                jobDetail.items = items;

                if (jobDetail.job_status == this.commonConstants.JOB.JOB_STATUS.INPROGRESS) {
                    jobDetail.driver_last_location = await this.jobApiModel.fetchObjWithSelectedFields({ 'user_id': jobDetail.driver_id }, ["location", "latitude", "longitude"], this.tableConstants.C2C_USER_LOCATION)
                }

            }
            jobDetail.driver_id = this.commonHelpers.encrypt(jobDetail.driver_id);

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
                'company_name ': req.body.company_name,
                'estimated_stops ': req.body.estimated_stops,
                'created_at ': this.DateTimeUtil.getCurrentTimeObjForDB(),
            };

            await this.jobApiModel.createObj(insertData, this.tableConstants.C2C_B2B_ENQUIRES);

            let adminMails = await this.jobApiModel.fetchObjWithSelectedFields({ 'is_active': this.commonConstants.STATUS.YES }, ['email'], this.tableConstants.C2C_ADMIN);

            let adminEmailArr = [];

            adminMails.forEach(element => {
                adminEmailArr.push(element.email)
            });

            /** Code for email to admin's */
            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: adminEmailArr, // Receiver email
                subject: 'B2B Enquiry ' + process.env.APP_NAME,
                template: 'b2bEnquiry', // The name of the template file i.e b2bEnquiry.handlebars
                context: {
                    admin: true,
                    full_name: req.body.full_name,
                    appName: process.env.APP_NAME,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    email: req.body.email,
                    description: req.body.description,
                    category: checkCatData.value_name,
                    dial_code: req.body.dial_code,
                    phone_number: req.body.phone_number,
                    currentYear: currentYear,
                    nextYear: nextYear
                }
            };

            /** Send email code  */
            await this.Email.sendEmail(mailOptions).then(async (emailReturn) => {
                if (!emailReturn.status) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')
                }
            })

            /** Code for email to user */
            const mailOptionsTouser = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: req.body.email, // Receiver email
                subject: 'B2B Enquiry ' + process.env.APP_NAME,
                template: 'b2bEnquiry', // The name of the template file i.e b2bEnquiry.handlebars
                context: {
                    full_name: req.body.full_name,
                    appName: process.env.APP_NAME,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    email: req.body.email,
                    description: req.body.description,
                    category: checkCatData.value_name,
                    dial_code: req.body.dial_code,
                    phone_number: req.body.phone_number,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    currentYear: currentYear,
                    nextYear: nextYear
                }
            };

            /** Send email code  */
            await this.Email.sendEmail(mailOptionsTouser).then(async (emailReturn) => {
                if (!emailReturn.status) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')
                }
            })

            let adminDetail = await this.jobApiModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

            var notificationData = {
                "sender_id": null,
                "receiver_id": adminDetail.id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "type": this.commonConstants.NOTIFICATION_TYPE.OTHER,
                "type_id": null,
                "title": "New B2B Enquiry",
                "action": "new_b2b_enquiry",
                "description": `<strong>${req.body.full_name}</strong> ${localeService.translate("NOTIFY_NEW_B2B_ENQUIRY")}`,
            }
            await this.commonHelpers.setNotification(notificationData);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
   Function for payment summary
   @request
*/
    async paymentSummary(requestData, userData) {

        try {
            const temp_id = this.commonHelpers.decrypt(requestData.temp_id),
                payment_type = requestData.payment_type;

            // Fetch job data
            const jobData = await this.jobApiModel.fetchObjWithSingleRecord(
                { 'user_id': userData.user_id, 'id': temp_id },
                ['amount', 'id', 'payment_summary'],
                this.tableConstants.C2C_TEMP_JOBS
            );

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_TEMP_ID_NOT_FOUND');
            }

            // Fetch processing fee
            const processingFee = await this.jobApiModel.fetchObjWithSingleRecord(
                { 'pay_mode': payment_type, 'is_active': this.commonConstants.STATUS.ACTIVE },
                ['flat_value', 'percent_value'],
                this.tableConstants.C2C_SERVICE_CHARGES
            );

            var flatValue = Number(processingFee.flat_value),
                percentValue = Number(processingFee.percent_value),
                amount = Number(jobData.amount);

            jobData.payment_summary = JSON.parse(jobData.payment_summary);

            var discount = !jobData.payment_summary[0].discount ? 0 : Number(jobData.payment_summary[0].discount),
                coupon_value = jobData.payment_summary[0].coupon_code_value,
                coupon_code = jobData.payment_summary[0].coupon_code;

            // Calculate discounted amount
            let discountedAmount = amount - discount;

            // Calculate processing fee on the discounted amount
            const applyProcessingFee = (discountedAmount * (percentValue / 100)) + flatValue;

            // Calculate total amount
            const total_amount = discountedAmount + applyProcessingFee;

            // Fetch admin commission
            const admin_commission = await this.jobApiModel.fetchObjWithSingleRecord(
                { 'option_name': 'commission', 'option_type': 'commission' },
                ['option_value'],
                this.tableConstants.C2C_OPTIONS
            );

            // Create a JSON object
            const jsonObject = [{
                amount: amount.toFixed(2),
                processing_fee: applyProcessingFee.toFixed(2),
                discount: discount.toFixed(2),
                total_amount: total_amount.toFixed(2),
                payment_mode: payment_type,
                currency_code: this.commonConstants.CURRENCY.CODE,
                currency_symbol: this.commonConstants.CURRENCY.SYMBOL,
                coupon_code: coupon_code,
                coupon_code_value: coupon_value,
                admin_commission: admin_commission.option_value
            }];

            const updateData = { "payment_summary": JSON.stringify(jsonObject) };

            await this.jobApiModel.updateObj(updateData, { 'id': jobData.id }, this.tableConstants.C2C_TEMP_JOBS);

            // Create response
            const response = {
                amount: amount.toFixed(2),
                processing_fee: applyProcessingFee.toFixed(2),
                discount: discount.toFixed(2),
                total_amount: total_amount.toFixed(2),
                coupon_code: coupon_code,
                coupon_code_value: coupon_value,
                payment_mode: payment_type,
                currency_code: this.commonConstants.CURRENCY.CODE,
                currency_symbol: this.commonConstants.CURRENCY.SYMBOL
            };

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);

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
            const jobDriverId = await this.jobApiModel.fetchObjWithSingleRecord({ 'id': job_id }, ["id", "job_status", "driver_id"], this.tableConstants.C2C_JOBS);

            if (!jobDriverId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            var jobTrackList = await this.jobApiModel.fetchObjWithSelectedFields({ 'job_id': job_id }, ["id", "action", "image", "stop_number", "type", "created_at"], this.tableConstants.C2C_JOB_TRACKS);

            jobTrackList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)

                if (element.image) {
                    element.image = JSON.parse(element.image)
                    element.image.forEach((e, i) => {
                        element.image[i] = element.image[i] ? `${process.env.S3_BASE_PATH}${folderPath}/${element.image[i]}` : null;
                    });
                }

            });

            // if (jobDriverId.job_status == this.commonConstants.JOB.JOB_STATUS.INPROGRESS) {
            //     var driver_last_location = await this.jobApiModel.fetchObjWithSelectedFields({ 'user_id': jobDriverId.driver_id }, ["location", "latitude", "longitude"], this.tableConstants.C2C_USER_LOCATION)
            // }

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
                user_id = req.user.user_id,
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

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

            let userData = await this.baseModel.fetchFirstObj({ id: user_id }, this.tableConstants.C2C_USERS);
            let driverData = await this.baseModel.fetchFirstObj({ id: jobDriverId.driver_id }, this.tableConstants.C2C_USERS);
            let adminDetail = await this.baseModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

            var notificationData = {
                "sender_id": user_id,
                "receiver_id": adminDetail.id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": job_id,
                "title": "New job rating",
                "action": "new_job_rating",
                "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_NEW_JOB_RATING")}`,
            }
            await this.commonHelpers.setNotification(notificationData);

            var notificationData = {
                "sender_id": user_id,
                "receiver_id": jobDriverId.driver_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": job_id,
                "title": "Job rating",
                "action": "job_rating",
                "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_RATING")}`,
            }
            await this.commonHelpers.setNotification(notificationData);

            /** Code for email  */
            var mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: driverData.email, // Receiver email
                subject: 'Review & rating - ' + process.env.APP_NAME,
                template: 'ratingSent', // The name of the template file i.e ratingSent.handlebars,
                context: {
                    rating: rating,
                    review: review,
                    customerDetail: userData,
                    driverDetail: driverData,
                    email: driverData.email,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    app_name: process.env.APP_NAME,
                    currentYear: currentYear,
                    nextYear: nextYear,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                }
            }

            await this.Email.sendEmail(mailOptions);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error(error);
        }
    }

    /*
        Function to fetch job list 
        @request
    */

    async couponList(request) {
        try {
            // const userData = request.user;

            // // Check user type
            // if (userData.user_role !== this.commonConstants.USER_TYPE.CUSTOMER) {
            //     return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "DRIVER_DOES_NOT_PERMISSION")
            // }
            const where = {
                'is_active': this.commonConstants.STATUS.ACTIVE,
                'is_visible': this.commonConstants.COUPON.IS_VISIBLE.VISIBLE,
                'coupon_category': null
            }
            const fetchCouponList = await this.jobApiModel.fetchCouponList( where, this.tableConstants.C2C_COUPONS);
            
            for (let index = 0; index < fetchCouponList.length; index++) {
                const element = fetchCouponList[index];
                element.id = await this.commonHelpers.encrypt(element.id)

            }
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { couponList: fetchCouponList })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /**
     * Cancel job service
     * @param {*} req 
     */
    async cancelJob(req) {

        var jobId = this.commonHelpers.decrypt(req.params.job_id),
            userId = req.user.user_id,
            jobData = await this.jobApiModel.fetchObjWithSingleRecord({ 'id': jobId, 'user_id': userId }, ['id', 'job_status', 'driver_id', 'source_location', 'destination_location', 'availability_date', 'availability_time', 'amount'], this.tableConstants.C2C_JOBS),
            currentYear = this.DateTimeUtil.getCurrentYear(),
            nextYear = this.DateTimeUtil.getNextYear();

        if (!jobData) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID');
        }

        if ((jobData.job_status != this.commonConstants.JOB.JOB_STATUS.PENDING) && (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.CANCLE_CUSTOMER)) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CANT_CANCEL_THIS_JOB');
        }

        if (jobData.job_status == this.commonConstants.JOB.JOB_STATUS.CANCLE_CUSTOMER) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_ALREADY_CANCELLED');
        }

        await this.jobApiModel.updateObj({ 'job_status': this.commonConstants.JOB.JOB_STATUS.CANCLE_CUSTOMER }, { 'id': jobId }, this.tableConstants.C2C_JOBS);

        let userData = await this.baseModel.fetchFirstObj({ id: userId }, this.tableConstants.C2C_USERS);

        var notificationData = {
            "sender_id": userId,
            "receiver_id": jobData.driver_id,
            "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
            "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
            "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
            "type_id": jobId,
            "title": "Job cancelled",
            "action": "customer_cancelled_job",
            "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_CUSTOMER_CANCELLED_JOB")}`,

        }

        await this.commonHelpers.setNotification(notificationData);

        let adminData = await this.baseModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

        var notificationData = {
            "sender_id": userId,
            "receiver_id": adminData.id,
            "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
            "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
            "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
            "type_id": jobId,
            "title": "Job Cancelled",
            "action": "job_cancelled",
            "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_CANCELLED")}`,
        }
        await this.commonHelpers.setNotification(notificationData);

        /** Code for email **/
        const mailOptions = {
            from: process.env.SMTP_FROM_MAIL, // Sender address 
            to: adminData.email, // Receiver email
            subject: 'Job cancelled by customer ' + process.env.APP_NAME,
            template: 'jobCancel', // The name of the template file i.e jobCancel.handlebars
            context: {
                jobData: jobData,
                customerDetail: userData,
                appName: process.env.APP_NAME,
                logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                admin_base_url: process.env.ASSETS_URL_BASE,
                currentYear: currentYear,
                nextYear: nextYear
            }
        };

        /** Send email code  */
        await this.Email.sendEmail(mailOptions)

        return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

    }

    async driverLastLocation(req) {
        try {
            let driverId = this.commonHelpers.decrypt(req.query.driver_id);

            if (!driverId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
            }

            let driverData = await this.jobApiModel.fetchObjWithSingleRecord({ id: driverId, user_role: 'driver' }, ["id"], this.tableConstants.C2C_USERS);

            if (!driverData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
            }

            let driverLocation = await this.jobApiModel.fetchObjWithSingleRecord({ 'user_id': driverId }, ["location", "latitude", "longitude"], this.tableConstants.C2C_USER_LOCATION);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', driverLocation);

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    // Check coupon is valid or not 
    async checkCoupon(req) {
        try {
            const couponCode = req.query.coupon_code,
            userId = this.commonHelpers.decrypt(req.query.user_id),
            date = new Date();

            /** Check coupon code */
            let checkCouponCode = await this.baseModel.fetchFirstObj({ "coupon_code": couponCode, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_COUPONS),
            currentDate = await this.DateTimeUtil.changeFormat(date, "YYYY-MM-DD");
             
            if (!checkCouponCode || (currentDate > await this.DateTimeUtil.changeFormat(checkCouponCode.expire_date, "YYYY-MM-DD") && checkCouponCode.coupon_category != this.commonConstants.COUPON.CATEGORY.WELCOME)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_COUPON');
            }
            
            if( userId ) {
                // Check coupon code used or not 
                const checkCouponCodeUsed = await this.commonJobModel.getUserJobData(userId, couponCode)
              
                if(checkCouponCodeUsed) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'COUPON_ALREADY_USED');
                }
            }
           
            checkCouponCode.id = await this.commonHelpers.encrypt(checkCouponCode.id)

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', checkCouponCode);

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }
}

module.exports = jobApiService; // export module 