import Path from "path";
import { StatusCodes } from "http-status-codes";
import { response } from "express";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

class jobService {
    constructor({ jobModel, DateTimeUtil, logger, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, masterApiCommonService, Email }) {
        this.jobModel = jobModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;
        this.masterApiCommonService = masterApiCommonService;
        this.Email = Email;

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
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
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
                        (first_name LIKE '%${search_value}%' OR last_name LIKE '%${search_value}%' OR source_location LIKE '%${search_value}%' OR destination_location LIKE '%${search_value}%')`;
            } else {
                var search_query = "";
            }

            // Define query conditions when list type is pending 
            let where, whereInKey, whereInReq, orWhere = {}, offset, loadMore, andWhere = {};
            if (listType == this.commonConstants.JOB_LIST_TYPE.PENDING) { // For pending job list
                where = {
                    'job.driver_id': userData.user_id,
                    'request_status': this.commonConstants.JOB.REQUEST_STATUS.PENDING,
                    'job_status': this.commonConstants.JOB.JOB_STATUS.PENDING,
                }
                andWhere = {}
                orWhere = {
                    'job_status': this.commonConstants.JOB.JOB_STATUS.PENDING,
                    'ja.driver_id': userData.user_id
                }

                const whereCancel = {
                    job_status: this.commonConstants.JOB.JOB_STATUS.PENDING,
                    request_status: this.commonConstants.JOB.REQUEST_STATUS.REJECT_DRIVER,
                    is_admin_assign: this.commonConstants.STATUS.NO
                }
                const orWhereCancel = {
                    request_status: this.commonConstants.JOB.REQUEST_STATUS.ACCEPT,
                    job_status: this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER
                },
                    whereNot = {
                        'job.driver_id': userData.user_id
                    }

                // Fetch cancel job list based on the query conditions
                const cancelList = await this.jobModel.cancelJobList(whereCancel, orWhereCancel, whereNot, categoryArray, requestData.date, offset, requestData.source_latitude, requestData.source_longitude, requestData.location, requestData.distance, requestData.search, userData.user_id);

                cancelList.forEach(element => {
                    delete element.user_doc_status;
                });

                var cancelJobList = cancelList.map(job => {
                    job.is_direct_job = this.commonConstants.JOB_DIRECT_STATUS.INDIRECT;
                    const { radius, distance, time_slots, ...rest } = job;
                    return rest;
                });

            } else if (listType == this.commonConstants.JOB_LIST_TYPE.CURRENT) { // For current job list
                where = {
                    'job.driver_id': userData.user_id,
                    request_status: this.commonConstants.JOB.REQUEST_STATUS.ACCEPT
                }
                whereInKey = "job_status"
                whereInReq = [this.commonConstants.JOB.JOB_STATUS.PENDING, this.commonConstants.JOB.JOB_STATUS.INPROGRESS]
                var cancelJobList = [];
            } else { // For job history list
                where = {
                    'job.driver_id': userData.user_id
                }
                whereInKey = "job_status"
                whereInReq = [this.commonConstants.JOB.JOB_STATUS.COMPLETE, this.commonConstants.JOB.JOB_STATUS.CANCLE_CUSTOMER, this.commonConstants.JOB.JOB_STATUS.CANCLE_BY_ADMIN]
                var cancelJobList = [];
                //manage pagination for job history
                let page_no = requestData.page_no;
                if (page_no <= 0 || page_no == undefined) {
                    page_no = 1;
                }

                // let limit = 10;
                offset = (page_no - 1) * limit;

                // Fetch total count of job 
                const jobCount = await this.jobModel.countJobs(where, whereInKey, whereInReq, categoryArray, requestData.date, filter_by_start_date, filter_by_end_date, offset, requestData.source_latitude, requestData.source_longitude, requestData.location, requestData.distance, search_query, orWhere, andWhere);

                const totalData = offset + limit;
                loadMore = false;
                if (totalData < jobCount) {
                    loadMore = true;
                }

                var whereInReqForAmount = [this.commonConstants.JOB.JOB_STATUS.COMPLETE];

                // Fetch job list based on the query conditions
                const totalDriverEarningList = await this.jobModel.jobList(where, whereInKey, whereInReqForAmount, categoryArray, requestData.date, filter_by_start_date, filter_by_end_date, offset, requestData.source_latitude, requestData.source_longitude, requestData.location, requestData.distance, search_query, orWhere, andWhere, 'none', '');

                var totalAmount = 0;
                for (let index = 0; index < totalDriverEarningList.length; index++) {

                    const element = JSON.parse(totalDriverEarningList[index].payment_summary);

                    if (element[0].admin_amount) {
                        totalAmount += Number(element[0].admin_amount);
                    } else {
                        totalAmount += Number(element[0].amount);
                    }

                }

            }

            // Fetch job list based on the query conditions
            const list = await this.jobModel.jobList(where, whereInKey, whereInReq, categoryArray, requestData.date, filter_by_start_date, filter_by_end_date, offset, requestData.source_latitude, requestData.source_longitude, requestData.location, requestData.distance, search_query, orWhere, andWhere, listType, limit);

            const updatedJobList = list.map(job => ({ ...job, is_direct_job: job.is_admin_assign == this.commonConstants.STATUS.YES ? this.commonConstants.JOB_DIRECT_STATUS.INDIRECT : this.commonConstants.JOB_DIRECT_STATUS.DIRECT }));

            let mergedJobList = [...cancelJobList, ...updatedJobList];

            const jobList = Array.from(new Map(mergedJobList.map(job => [job.id, job])).values());

            // Process job list data
            const jobListData = await Promise.all(jobList.map(async job => {
                const items = await this.jobModel.getItemData([job.id], "job_id");

                if (job.request_status == this.commonConstants.JOB.REQUEST_STATUS.PENDING || job.request_status == this.commonConstants.JOB.REQUEST_STATUS.REJECT_DRIVER) {
                    //Get time diffrence
                    const timeDiffernce = this.DateTimeUtil.getTimeDiffernce(job.availability_time, job.availability_date);
                    if ((timeDiffernce - this.commonConstants.MINUTES) > this.commonConstants.TIME_FRAME) {
                        job.time_frame = this.commonConstants.TIME_FRAME
                    } else {
                        job.time_frame = timeDiffernce
                    }
                } else {
                    job.time_frame = ""
                }

                //Parse the payment summary data
                job.payment_summary = JSON.parse(job.payment_summary);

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

            // Sort jobListData by availability_date in ascending order
            jobListData.sort((a, b) => new Date(a.availability_date) - new Date(b.availability_date));

            //For job list manage response
            if (listType == this.commonConstants.JOB_LIST_TYPE.ALL) {
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { jobList: jobListData, driverEarning: totalAmount.toFixed(2), loadMore: loadMore })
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
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            const where = {
                // 'driver_id': userData.user_id,
                'id': jobId
            },
                selectedColoumm = ["source_location", "source_latitude", "source_longitude", "source_city", "source_postal_code", "destination_location", "destination_latitude", "destination_longitude", "destination_city", "destination_postal_code", "new_location", "new_latitude", "new_longitude", "availability_date", "availability_time", "source_floor_id", "destination_floor_id",
                    "job_status", "request_status", "payment_release", "category_id", "source_property_type_id", "destination_property_type_id", "total_distance", "vehicle_type_id", "helper_id", "is_source_lift", "is_destination_lift", "estimated_time", "add_stop as stops", "user_id", "driver_id", "payment_summary", "is_admin_assign", "is_admin_created"];

            // Fetch job details based on the query conditions
            const jobData = await this.jobModel.fetchObjWithSelectedFieldsRow(where, selectedColoumm, this.tableConstants.C2C_JOBS);
            const ratingData = await this.jobModel.fetchObjWithSingleRecord({ driver_id: userData.user_id, job_id: jobId }, ['rating', 'review'], this.tableConstants.C2C_REVIEWS_RATINGS);
            //Get track data
            const Itemimages = await this.jobModel.fetchObjWithSelectedFieldsRow({ job_id: jobId }, ["action", "image"], this.tableConstants.C2C_JOB_TRACKS);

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

                jobDetail.rating_review = ratingData != undefined ? ratingData : {};

                //Get category_name
                const categoryName = await this.jobModel.fetchObjWithSingleRecord({ id: jobDetail.category_id }, ["name as category_name"], this.tableConstants.C2C_CATEGORIES);

                //Get customer info
                const customer = await this.jobModel.fetchObjWithSingleRecord({ id: jobDetail.user_id }, ["first_name", "last_name", "email", "dial_code", "phone_number", (`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/', image), image) AS profile_image`)], this.tableConstants.C2C_USERS);

                //Get vehicel Type info
                const selectedColoumm = [
                    "vehicle_name",
                    `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH}/', vehicle_image), vehicle_image) AS vehicle_image`
                ]
                const vehicelType = await this.jobModel.fetchObjWithSingleRecord({ id: jobDetail.vehicle_type_id }, selectedColoumm, this.tableConstants.C2C_VEHICLE_INFOS);

                //Add category name, driver and vehicle info in job Details obj
                jobDetail.category_name = categoryName.category_name
                jobDetail.customer_vehicle = vehicelType
                jobDetail.customer_info = { ...customer }

                //pickup and delivered image
                jobDetail.pickup_image = pickupImage;
                jobDetail.delivered_image = deliveredImage;

                //Get current tracking status
                const trackingData = await this.jobModel.fetchLastObj({ job_id: jobId }, this.tableConstants.C2C_JOB_TRACKS);

                jobDetail.tracking_status = trackingData != undefined ? trackingData.action : null;
                jobDetail.stop_number = trackingData != undefined ? trackingData.stop_number : null;
                jobDetail.stop_type = trackingData != undefined ? trackingData.type : null;

                var stop_images = await this.jobModel.fetchObjWithSelectedFields({ job_id: jobId, type: this.commonConstants.STOP_TYPE.RESUME }, ['stop_number', 'image'], this.tableConstants.C2C_JOB_TRACKS)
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

                delete jobDetail.source_floor_id,
                    delete jobDetail.destination_floor_id,
                    delete jobDetail.category_id,
                    delete jobDetail.source_property_type_id,
                    delete jobDetail.destination_property_type_id,
                    delete jobDetail.helper_id,
                    delete jobDetail.vehicle_type_id,
                    delete jobDetail.user_id

                const itemsData = await this.jobModel.getItemData([jobId], "job_id");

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
                    jobDetail.driver_last_location = await this.jobModel.fetchObjWithSelectedFields({ 'user_id': jobDetail.driver_id }, ["location", "latitude", "longitude"], this.tableConstants.C2C_USER_LOCATION)
                }

            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobDetail)
        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
    Function to change the status of job
    @requestData request req body
   */
    async changeRequestStatus(reqParam, userData, requestData) {
        try {

            // Decrypt the job_id from the request parameters
            const jobId = this.commonHelpers.decrypt(reqParam.job_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching job data details
            const where = { id: jobId };

            // Fetch job details from the database
            const jobData = await this.jobModel.fetchObjWithSingleRecord(where, ["id", "request_status", "user_id", "driver_id", "job_status"], this.tableConstants.C2C_JOBS);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            // //Check if already status exits in db then return error
            // if (jobData.request_status == requestData.request_status) {
            //     return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "REQUEST_STATUS_ALREADY_EXISTS")
            // }

            //Check if already status exits in db then return error
            if (jobData.request_status == this.commonConstants.JOB.REQUEST_STATUS.ACCEPT && jobData.job_status != this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CAN_NOT_CHANGE_REQUEST_STATUS")
            }

            let updateCondition;
            var notificationData = {
                "sender_id": userData.user_id,
                "receiver_id": jobData.user_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobData.id
            }
            let userDetail = await this.jobModel.fetchFirstObj({ id: userData.user_id }, this.tableConstants.C2C_USERS);

            if (requestData.request_status == this.commonConstants.JOB.REQUEST_STATUS.ACCEPT) {
                updateCondition = { request_status: requestData.request_status, job_status: this.commonConstants.JOB.JOB_STATUS.PENDING, driver_id: userData.user_id, is_admin_assign: this.commonConstants.STATUS.YES }

                await this.jobModel.deleteObj({ 'type_id': jobId, 'receiver_type': this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER, 'type': this.commonConstants.NOTIFICATION_TYPE.JOB }, this.tableConstants.C2C_NOTIFICATIONS);

                notificationData.title = "Job accepted"
                notificationData.action = "job_accepted"
                notificationData.description = `<strong>${userDetail.first_name} ${userDetail.last_name}</strong> ${localeService.translate("NOTIFY_JOB_ACCEPTED")}`

                await this.jobModel.deleteObj({ 'job_id': jobId }, this.tableConstants.C2C_JOB_ASSIGNMENTS);
                await this.jobModel.deleteObj({ 'job_id': jobId }, this.tableConstants.C2C_JOB_CANCELLATIONS);

                await this.commonHelpers.setNotification(notificationData);
            } else {
                updateCondition = { request_status: requestData.request_status }
                // add data into cancellation table 
                let insertData = { 'job_id': jobId, driver_id: userData.user_id, 'created_at': this.DateTimeUtil.getCurrentTimeObjForDB() }
                await this.jobModel.createObj(insertData, this.tableConstants.C2C_JOB_CANCELLATIONS);
                notificationData.title = "Job declined"
                notificationData.action = "job_declined"
                notificationData.description = `<strong>${userDetail.first_name} ${userDetail.last_name}</strong> ${localeService.translate("NOTIFY_JOB_DECLINED")}`

                let adminDetail = await this.jobModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN),
                    assignedUser = await this.jobModel.fetchFirstObj({ job_id: jobId, driver_id: userData.user_id }, this.tableConstants.C2C_JOB_ASSIGNMENTS);

                await this.jobModel.deleteObj({ 'type_id': jobId, 'receiver_type': this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER, 'type': this.commonConstants.NOTIFICATION_TYPE.JOB, 'receiver_id': userData.user_id }, this.tableConstants.C2C_NOTIFICATIONS);

                await this.jobModel.deleteObj({ 'job_id': jobId, 'driver_id': userData.user_id }, this.tableConstants.C2C_JOB_ASSIGNMENTS);

                if (assignedUser || userData.user_id == jobData.driver_id) {

                    var notificationDataForAdmin = {
                        "sender_id": notificationData.sender_id,
                        "receiver_id": adminDetail.id,
                        "sender_type": notificationData.sender_type,
                        "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                        "type": notificationData.type,
                        "type_id": notificationData.type_id,
                        "title": notificationData.title,
                        "action": notificationData.action,
                        "description": `<strong>${userDetail.first_name} ${userDetail.last_name}</strong> ${localeService.translate("NOTIFY_JOB_DECLINED_TO_ADMIN")}`,
                    }
                    await this.commonHelpers.setNotification(notificationDataForAdmin);

                }
            }

            if (userData.user_id == jobData.driver_id && requestData.request_status != this.commonConstants.JOB.REQUEST_STATUS.ACCEPT) {
                await this.commonHelpers.setNotification(notificationData);
            }

            // Update request status 
            let updateResult = await this.jobModel.updateObj(updateCondition, where, this.tableConstants.C2C_JOBS);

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

    /**
     * Function to track job status
     * @param {*} req 
     */
    async trackJobStatus(req) {
        try {

            let job_id = this.commonHelpers.decrypt(req.body.job_id),
                userId = req.user.user_id,
                action = req.body.action;

            // Fetch job driver id from the database
            const jobDetail = await this.jobModel.fetchObjWithSingleRecord({ 'id': job_id }, ["id", "driver_id", "user_id", "add_stop", "source_location", "destination_location", "availability_time", "availability_date", "vehicle_type_id", "payment_summary"], this.tableConstants.C2C_JOBS),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            if (!jobDetail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if (jobDetail.driver_id != userId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_DOES_NOT_PERMISSION')
            }

            const lastJobTrackStatus = await this.jobModel.fetchLastObj({ 'job_id': job_id }, this.tableConstants.C2C_JOB_TRACKS);


            if (lastJobTrackStatus && lastJobTrackStatus.type) {
                var newStoptype = lastJobTrackStatus.type == this.commonConstants.STOP_TYPE.REACHED ? this.commonConstants.STOP_TYPE.RESUME : this.commonConstants.STOP_TYPE.REACHED;
            }

            //Check if already status exits in db then return error
            if (lastJobTrackStatus && (lastJobTrackStatus.action == action) && (lastJobTrackStatus.action != this.commonConstants.JOB_TRACK_ACTION.STOP)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "REQUEST_STATUS_ALREADY_EXISTS")
            }

            jobDetail.add_stop = jobDetail.add_stop == null ? 0 : JSON.parse(jobDetail.add_stop);
            var stop_count = jobDetail.add_stop == 0 ? 0 : jobDetail.add_stop.length,
                lastCount;
            if (lastJobTrackStatus) {
                lastCount = lastJobTrackStatus.stop_number;
            } else {
                lastCount = 1;
            }

            if (stop_count > 0 && action == this.commonConstants.JOB_TRACK_ACTION.ONTHEWAY) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "STOP_ACTION_REQUIRED")
            }

            let insertData = { 'job_id': job_id, 'action': action, 'created_at': this.DateTimeUtil.getCurrentTimeObjForDB() }

            if (req.files && req.files.image && (action == this.commonConstants.JOB_TRACK_ACTION.PICKUP || action == this.commonConstants.JOB_TRACK_ACTION.DELIVERED || (action == this.commonConstants.JOB_TRACK_ACTION.STOP && newStoptype == this.commonConstants.STOP_TYPE.RESUME))) {

                var images = req.files.image,
                    uploadImageArr = [];

                // Check if images is not an array
                if (!Array.isArray(images)) {
                    // If it's not an array, convert it into an array
                    images = [images];
                }

                for (let index = 0; index < images.length; index++) {
                    const element = images[index];

                    /**  Checking image size */
                    if (Math.round(element.size) >= this.commonConstants.JOB_TRACK.MAX_ALLOW_SIZE) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PICTURE_SIZE_LIMIT')
                    }
                    /** Checking extension for image */

                    const extensionName = Path.extname(element.name).toLowerCase(),
                        allowedExtention = this.commonConstants.JOB_TRACK.ALLOW_EXTENSIONS;

                    if (!allowedExtention.includes(extensionName)) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_EXTENTION')
                    }

                    if (images.length > this.commonConstants.JOB_TRACK.IMAGE_LIMIT) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'MAX_IMAGE_LIMIT')
                    }

                    const uploadedImage = await this.FileUpload.uploadToS3(element, this.commonConstants.JOB_TRACK.FILE_UPLOAD_PATH);

                    /** If icon updation failed*/
                    if (uploadedImage == undefined) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
                    }
                    uploadImageArr.push(uploadedImage);
                }
                insertData.image = JSON.stringify(uploadImageArr);
            }

            else if (!req.files && (action == this.commonConstants.JOB_TRACK_ACTION.PICKUP || action == this.commonConstants.JOB_TRACK_ACTION.DELIVERED || (action == this.commonConstants.JOB_TRACK_ACTION.STOP && newStoptype == this.commonConstants.STOP_TYPE.RESUME))) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "IMAGE_REQUIRED_FOR_ACTION")
            }

            if (action == this.commonConstants.JOB_TRACK_ACTION.STOP) {

                if (stop_count == 0) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "NO_STOPS_IN_JOB")
                }

                if ((stop_count == lastCount) && lastJobTrackStatus.type == this.commonConstants.STOP_TYPE.RESUME) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "NO_MORE_STOP_AVAILBLE")
                }

                if (lastCount <= stop_count && lastJobTrackStatus.type == this.commonConstants.STOP_TYPE.REACHED) {
                    insertData.action = this.commonConstants.JOB_TRACK_ACTION.STOP;
                    insertData.stop_number = lastCount;
                    insertData.type = this.commonConstants.STOP_TYPE.RESUME;
                }
                else if (lastCount <= stop_count && lastJobTrackStatus.type == this.commonConstants.STOP_TYPE.RESUME) {
                    insertData.action = this.commonConstants.JOB_TRACK_ACTION.STOP;
                    insertData.stop_number = parseInt(lastCount) + 1;
                    insertData.type = this.commonConstants.STOP_TYPE.REACHED;
                } else {
                    insertData.action = this.commonConstants.JOB_TRACK_ACTION.STOP;
                    insertData.stop_number = 1;
                    insertData.type = this.commonConstants.STOP_TYPE.REACHED;
                }

            }

            let userData = await this.jobModel.fetchFirstObj({ id: userId }, this.tableConstants.C2C_USERS);

            var notificationData = {
                "sender_id": userId,
                "receiver_id": jobDetail.user_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": job_id
            }

            // Update action 
            let updateResult = await this.jobModel.createObj(insertData, this.tableConstants.C2C_JOB_TRACKS);
            const userEmail = await this.jobModel.fetchObjWithSingleRecord({ 'id': jobDetail.user_id }, ["first_name", "last_name", "email", "image"], this.tableConstants.C2C_USERS);
            const driverEmail = await this.jobModel.fetchObjWithSingleRecord({ 'id': userId }, ["first_name", "last_name", "email"], this.tableConstants.C2C_USERS);

            let mailOptions = {};
            let attachmentImages = [];
            var imagesForAttachment = [];

            if (req.files) {
                imagesForAttachment = req.files.image;
            }

            if (!Array.isArray(imagesForAttachment)) {
                // If it's not an array, convert it into an array
                imagesForAttachment = [imagesForAttachment];
            }

            for (let index = 0; index < imagesForAttachment.length; index++) {
                const element = imagesForAttachment[index];

                attachmentImages.push({
                    filename: "city2cityimg.png",
                    content: element.data
                })

            }

            jobDetail.availability_date = await this.DateTimeUtil.changeFormat(jobDetail.availability_date, "YYYY-MM-DD");

            switch (action) {
                case this.commonConstants.JOB_TRACK_ACTION.START:

                    await this.jobModel.updateObj(
                        { 'job_status': this.commonConstants.JOB.JOB_STATUS.INPROGRESS },
                        { 'id': job_id },
                        this.tableConstants.C2C_JOBS
                    );
                    notificationData.title = "Job start";
                    notificationData.action = "job_start";
                    notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_START")}`;

                    /** Code for email  */
                    mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: userEmail.email, // Receiver email
                        subject: 'Job status - ' + process.env.APP_NAME,
                        template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                        context: {
                            job_status: this.commonConstants.JOB_TRACK_ACTION.START,
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            availability_date: jobDetail.availability_date,
                            availability_time: jobDetail.availability_time,
                            user_name: userData.first_name,
                            email: userEmail.email,
                            admin_base_url: process.env.ASSETS_URL_BASE,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        }
                    }

                    break;


                case this.commonConstants.JOB_TRACK_ACTION.DELIVERED:
                    await this.jobModel.updateObj(
                        { 'job_status': this.commonConstants.JOB.JOB_STATUS.COMPLETE },
                        { 'id': job_id },
                        this.tableConstants.C2C_JOBS
                    );
                    notificationData.title = "Job delivered";
                    notificationData.action = "job_delivered";
                    notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_DELIVERED")}`;

                    /** Code for email  */
                    mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: userEmail.email, // Receiver email
                        subject: 'Job status - ' + process.env.APP_NAME,
                        template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                        context: {
                            job_status: this.commonConstants.JOB_TRACK_ACTION.DELIVERED,
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            availability_date: jobDetail.availability_date,
                            availability_time: jobDetail.availability_time,
                            user_name: userData.first_name,
                            email: userEmail.email,
                            admin_base_url: process.env.ASSETS_URL_BASE,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        },
                        attachments: attachmentImages
                    }

                    const vehicelType = await this.jobModel.fetchObjWithSingleRecord({ id: jobDetail.vehicle_type_id }, ["vehicle_name",
                        `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH}/', vehicle_image), vehicle_image) AS vehicle_image`], this.tableConstants.C2C_VEHICLE_INFOS);

                    //Parse the payment summary data
                    jobDetail.payment_summary = JSON.parse(jobDetail.payment_summary);
                    var customer_image = userEmail.image == null ? `${this.folderConstants.DEFAULT.USERS_DEFAULT_IMAGE}` : `${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/${userEmail.image}`;

                    /** Code for email  */
                    var mailOptionsForCompleteJob = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: driverEmail.email, // Receiver email
                        subject: 'Job Completed - ' + process.env.APP_NAME,
                        template: 'jobCompleted', // The name of the template file i.e jobCompleted.handlebars,
                        context: {
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            new_location: jobDetail.new_location,
                            availability_date: jobDetail.availability_date,
                            driverDetail: userData,
                            customer_image: customer_image,
                            customerDetail: userEmail,
                            vehicelType: vehicelType,
                            payment_summary: jobDetail.payment_summary[0],
                            availability_time: jobDetail.availability_time,
                            email: driverEmail.email,
                            adminBaseUrl: `${process.env.ASSETS_URL_BASE}/`,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        }
                    }
                    await this.Email.sendEmail(mailOptionsForCompleteJob);

                    var driver_image = userData.image == null ? `${this.folderConstants.DEFAULT.USERS_DEFAULT_IMAGE}` : `${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/${userData.image}`;

                    /** Code for email  */
                    var mailOptionsForCompleteJobToCustomer = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: userEmail.email, // Receiver email
                        subject: 'Job Completed - ' + process.env.APP_NAME,
                        template: 'requestRating', // The name of the template file i.e requestRating.handlebars,
                        context: {
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            new_location: jobDetail.new_location,
                            availability_date: jobDetail.availability_date,
                            driver_image: driver_image,
                            driverDetail: userData,
                            customerDetail: userEmail,
                            vehicelType: vehicelType,
                            payment_summary: jobDetail.payment_summary[0],
                            availability_time: jobDetail.availability_time,
                            email: userEmail.email,
                            adminBaseUrl: `${process.env.ASSETS_URL_BASE}/`,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        }
                    }

                    await this.Email.sendEmail(mailOptionsForCompleteJobToCustomer);

                    break;

                case this.commonConstants.JOB_TRACK_ACTION.PICKUP:
                    notificationData.title = "Job pickup";
                    notificationData.action = "job_pickup";
                    notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_PICKUP")}`;

                    /** Code for email  */
                    mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: userEmail.email, // Receiver email
                        subject: 'Job status - ' + process.env.APP_NAME,
                        template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                        context: {
                            job_status: this.commonConstants.JOB_TRACK_ACTION.PICKUP,
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            availability_date: jobDetail.availability_date,
                            user_name: userData.first_name,
                            availability_time: jobDetail.availability_time,
                            email: userEmail.email,
                            admin_base_url: process.env.ASSETS_URL_BASE,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        },
                        attachments: attachmentImages
                    }

                    break;

                case this.commonConstants.JOB_TRACK_ACTION.ONTHEWAY:
                    notificationData.title = "Job on the way";
                    notificationData.action = "job_ontheway";
                    notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_ONTHEWAY")}`;

                    /** Code for email  */
                    mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: userEmail.email, // Receiver email
                        subject: 'Job status - ' + process.env.APP_NAME,
                        template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                        context: {
                            job_status: this.commonConstants.JOB_TRACK_ACTION.ONTHEWAY,
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            availability_date: jobDetail.availability_date,
                            user_name: userData.first_name,
                            availability_time: jobDetail.availability_time,
                            email: userEmail.email,
                            admin_base_url: process.env.ASSETS_URL_BASE,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        }
                    }

                    break;

                case this.commonConstants.JOB_TRACK_ACTION.STOP && (insertData.type == this.commonConstants.STOP_TYPE.REACHED):
                    notificationData.title = "Reached on stop";
                    notificationData.action = "reached_on_stop";
                    notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_REACHED_ON_STOP")} ${insertData.stop_number}.`;

                    /** Code for email  */
                    mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: userEmail.email, // Receiver email
                        subject: 'Job status - ' + process.env.APP_NAME,
                        template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                        context: {
                            job_status: this.commonConstants.JOB_TRACK_ACTION.STOP,
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            availability_date: jobDetail.availability_date,
                            user_name: userData.first_name,
                            availability_time: jobDetail.availability_time,
                            email: userEmail.email,
                            admin_base_url: process.env.ASSETS_URL_BASE,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        }
                    }

                    break;

                case (this.commonConstants.JOB_TRACK_ACTION.STOP):

                    if (insertData.type == this.commonConstants.STOP_TYPE.REACHED) {
                        notificationData.title = "Reached on stop";
                        notificationData.action = "reached_on_stop";
                        notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_REACHED_ON_STOP")} ${insertData.stop_number}.`;

                        /** Code for email  */
                        mailOptions = {
                            from: process.env.SMTP_FROM_MAIL, // Sender address 
                            to: userEmail.email, // Receiver email
                            subject: 'Job status - ' + process.env.APP_NAME,
                            template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                            context: {
                                job_status: this.commonConstants.JOB_TRACK_ACTION.REACHED,
                                stop_status: this.commonConstants.STOP_TYPE.REACHED,
                                stop_no: insertData.stop_number,
                                source_location: jobDetail.source_location,
                                destination_location: jobDetail.destination_location,
                                availability_date: jobDetail.availability_date,
                                user_name: userData.first_name,
                                availability_time: jobDetail.availability_time,
                                email: userEmail.email,
                                admin_base_url: process.env.ASSETS_URL_BASE,
                                app_name: process.env.APP_NAME,
                                currentYear: currentYear,
                                nextYear: nextYear,
                                logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                            },
                            attachments: attachmentImages
                        }

                        break;
                    }
                    else {
                        notificationData.title = "Resumed from stop";
                        notificationData.action = "resumed_from_stop";
                        notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_RESUMED_FROM_STOP")} ${insertData.stop_number}.`;

                        /** Code for email  */
                        mailOptions = {
                            from: process.env.SMTP_FROM_MAIL, // Sender address 
                            to: userEmail.email, // Receiver email
                            subject: 'Job status - ' + process.env.APP_NAME,
                            template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                            context: {
                                job_status: this.commonConstants.JOB_TRACK_ACTION.STOP,
                                stop_status: this.commonConstants.STOP_TYPE.RESUME,
                                stop_no: insertData.stop_number,
                                source_location: jobDetail.source_location,
                                destination_location: jobDetail.destination_location,
                                availability_date: jobDetail.availability_date,
                                user_name: userData.first_name,
                                availability_time: jobDetail.availability_time,
                                email: userEmail.email,
                                admin_base_url: process.env.ASSETS_URL_BASE,
                                app_name: process.env.APP_NAME,
                                currentYear: currentYear,
                                nextYear: nextYear,
                                logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                            },
                            attachments: attachmentImages
                        }

                        break;
                    }


                case this.commonConstants.JOB_TRACK_ACTION.REACHED:
                    notificationData.title = "Job reached";
                    notificationData.action = "job_reached";
                    notificationData.description = `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_JOB_REACHED")}`;

                    /** Code for email  */
                    mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: userEmail.email, // Receiver email
                        subject: 'Job tracking- ' + process.env.APP_NAME,
                        template: 'trackStatus', // The name of the template file i.e trackStatus.handlebars,
                        context: {
                            job_status: this.commonConstants.JOB_TRACK_ACTION.REACHED,
                            source_location: jobDetail.source_location,
                            destination_location: jobDetail.destination_location,
                            availability_date: jobDetail.availability_date,
                            user_name: userData.first_name,
                            availability_time: jobDetail.availability_time,
                            email: userEmail.email,
                            admin_base_url: process.env.ASSETS_URL_BASE,
                            app_name: process.env.APP_NAME,
                            currentYear: currentYear,
                            nextYear: nextYear,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`
                        }
                    }

                    break;
            }

            mailOptions.context.job_status == this.commonConstants.JOB_TRACK_ACTION.ONTHEWAY ? 'on the way' : mailOptions.context.job_status;
            await this.commonHelpers.setNotification(notificationData);
            await this.Email.sendEmail(mailOptions);

            if (updateResult) {
                // return login success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /*
    Function to Request for payout
    @requestData request req body
   */
    async requestForPayout(reqParam, userData, requestData) {
        try {

            // Decrypt the job_id from the request parameters
            const jobId = this.commonHelpers.decrypt(reqParam.job_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching job data details
            const where = { id: jobId, driver_id: userData.user_id };

            // Fetch job details from the database
            const jobData = await this.jobModel.fetchObjWithSingleRecord(where, ["payment_release", "job_status"], this.tableConstants.C2C_JOBS);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.COMPLETE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_IS_INCOMPLETE')
            }

            //Check if already status exits in db then return error
            if (jobData.payment_release == this.commonConstants.JOB.PAYMENT_STATUS.REQUEST_PAYMENT) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "REQUEST_STATUS_ALREADY_EXISTS")
            }

            // Update request status 
            let updateResult = await this.jobModel.updateObj({ 'payment_release': this.commonConstants.JOB.PAYMENT_STATUS.REQUEST_PAYMENT, "updated_at": this.DateTimeUtil.getCurrentTimeObjForDB() }, where, this.tableConstants.C2C_JOBS);

            let userDetail = await this.jobModel.fetchFirstObj({ id: userData.user_id }, this.tableConstants.C2C_USERS);
            let adminDetail = await this.jobModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

            var notificationData = {
                "sender_id": userData.user_id,
                "receiver_id": adminDetail.id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Request payout",
                "action": "request_payout",
                "description": `<strong>${userDetail.first_name} ${userDetail.last_name}</strong> ${localeService.translate("NOTIFY_JOB_REQUEST_PAYOUT")}`,
            }
            await this.commonHelpers.setNotification(notificationData);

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
        Function to get jobs date according to month
        @requestData request req body
   */
    async monthlyJobsDate(reqQuery, userData) {
        try {

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching job data details
            const where = {
                driver_id: userData.user_id,
                request_status: this.commonConstants.JOB.REQUEST_STATUS.ACCEPT
            }
            // Fetch job details from the database
            const jobData = await this.jobModel.monthlyJobsDate(where, reqQuery);

            // return success response
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobData)


        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    async cancelJob(req) {
        try {

            let jobId = this.commonHelpers.decrypt(req.params.job_id),
                driverId = req.user.user_id,
                reason = req.body.reason,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                // Fetch job details from the database
                jobData = await this.jobModel.fetchObjWithSingleRecord({ id: jobId, driver_id: driverId }, ["id", "request_status", "job_status", "driver_id", "user_id"], this.tableConstants.C2C_JOBS);

            if (jobData) {

                if (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.PENDING && jobData.job_status != this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_INPROGESS')
                }

                if (jobData.job_status == this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER && jobData.driver_id == driverId) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_ALREADY_CANCELLED')
                }

                await this.jobModel.updateObj({ job_status: this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER }, { id: jobId }, this.tableConstants.C2C_JOBS);

                await this.jobModel.createObj({ 'job_id': jobId, 'driver_id': jobData.driver_id, 'type': this.commonConstants.JOB_HISTORY_TYPE.CANCELJOB, 'reason': reason, 'created_at': currentTime }, this.tableConstants.C2C_JOB_HISTORY);

                let userDetail = await this.jobModel.fetchFirstObj({ id: jobData.driver_id }, this.tableConstants.C2C_USERS);

                var notificationData = {
                    "sender_id": jobData.driver_id,
                    "receiver_id": jobData.user_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobId,
                    "title": "Cancel job",
                    "action": "driver_cancel_job",
                    "description": `<strong>${userDetail.first_name} ${userDetail.last_name}</strong> ${localeService.translate("NOTIFY_DRIVER_CANCELLED_JOB")}`,
                }

                this.commonHelpers.setNotification(notificationData);

                let adminDetail = await this.jobModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                var notificationData = {
                    "sender_id": jobData.driver_id,
                    "receiver_id": adminDetail.id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobId,
                    "title": "Cancelled job",
                    "action": "job_cancelled",
                    "description": `<strong>${userDetail.first_name} ${userDetail.last_name}</strong> ${localeService.translate("NOTIFY_JOB_CANCELLED")}`,
                }
                this.commonHelpers.setNotification(notificationData);

                // return success response
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

            } else {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

}

module.exports = jobService;