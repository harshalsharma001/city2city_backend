import { StatusCodes } from "http-status-codes";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

//Job service
class jobService {

    constructor({ jobAdminModel, DateTimeUtil, logger, commonHelpers, commonConstants, folderConstants, tableConstants, StripeLib, db, commonJobModel, Email }) {
        this.jobAdminModel = jobAdminModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;
        this.StripeLib = StripeLib;
        this.db = db;
        this.commonJobModel = commonJobModel;
        this.Email = Email;
    }

    async jobList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit,
                search = req.query.search,
                list_for = req.query.list_for,
                driver_id = req.query.driver_id != undefined ? this.commonHelpers.decrypt(req.query.driver_id) : '0',
                customer_id = req.query.customer_id != undefined ? this.commonHelpers.decrypt(req.query.customer_id) : '0',
                filter_by_start_date = req.query.filter_by_start_date,
                filter_by_end_date = req.query.filter_by_end_date,
                filter_by_job_status = req.query.filter_by_job_status,
                payment_release = req.query.payment_release,
                filter_by_track_job = req.query.filter_by_track_job,
                filter_by_category = req.query.filter_by_category != undefined ? this.commonHelpers.decrypt(req.query.filter_by_category) : null

            let totalData = offset + limit,
                loadMore = false;

            let [jobList, jobListCount] = await Promise.all([
                this.jobAdminModel.fetchJobList(driver_id, customer_id, list_for, filter_by_start_date, filter_by_end_date, filter_by_job_status,payment_release, filter_by_category, filter_by_track_job, search, limit, offset, this.tableConstants.C2C_JOBS),
                this.jobAdminModel.fetchJobList(driver_id, customer_id, list_for, filter_by_start_date, filter_by_end_date, filter_by_job_status,payment_release,filter_by_category, filter_by_track_job, search, limit, offset, this.tableConstants.C2C_JOBS, 1)
            ]);

            jobList.forEach(async element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.stops = element.stops != null && element.stops != "" ? (JSON.parse(element.stops)).length : 0
                element.date = await this.DateTimeUtil.changeFormat(element.date, "YYYY-MM-DD")
                element.payment_summary = JSON.parse(element.payment_summary)

                //For driver job list
                if (list_for == 1) {
                    delete element.driver_first_name;
                    delete element.driver_last_name;
                } //For customer job list
                else if (list_for == 2) {
                    delete element.customer_first_name;
                    delete element.customer_last_name;
                }
            });

            if (totalData < jobListCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { jobList, loadMore, jobListCount })

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async jobDetail(req) {
        try {
            const userFolderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH,
                folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
            let job_id = this.commonHelpers.decrypt(req.body.job_id),
                jobDetail = await this.jobAdminModel.fetchJobDetail(job_id, this.tableConstants.C2C_JOBS);
            const folderPath = this.commonConstants.JOB_TRACK.FILE_UPLOAD_PATH;

            if (!jobDetail) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            [jobDetail.driverList, jobDetail.items, jobDetail.rating, jobDetail.jobTrackList, jobDetail.driverCancelList, jobDetail.updatedAmountsList] = await Promise.all([
                this.jobAdminModel.fetchJoinObjWithSelectedFields({ 'job_id': job_id }, [`${this.tableConstants.C2C_JOB_ASSIGNMENTS}.id`, `first_name as driver_first_name`,
                    `last_name as driver_last_name`,
                    `email as driver_email`,
                this.db.raw(`CASE WHEN image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${userFolderPath}/', image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS driver_profile_image`)], 'id', this.tableConstants.C2C_USERS, `driver_id`, this.tableConstants.C2C_JOB_ASSIGNMENTS),

                this.jobAdminModel.fetchJobItems(job_id, this.tableConstants.C2C_JOB_ITEMS),

                this.jobAdminModel.fetchObjWithSelectedFields({ 'job_id': job_id }, ['review', 'rating'], this.tableConstants.C2C_REVIEWS_RATINGS),

                this.jobAdminModel.fetchObjWithSelectedFields({ 'job_id': job_id }, ["id", "action", "image", "stop_number", "type", "created_at"], this.tableConstants.C2C_JOB_TRACKS),

                this.jobAdminModel.fetchObjWithSelectedFields({ 'job_id': job_id, 'type': this.commonConstants.JOB_HISTORY_TYPE.CANCELJOB }, ["driver_id", "reason"], this.tableConstants.C2C_JOB_HISTORY),

                this.jobAdminModel.fetchObjWithSelectedFields({ 'job_id': job_id, 'type': this.commonConstants.JOB_HISTORY_TYPE.PRICE_UPDATE }, ["amount", "commission"], this.tableConstants.C2C_JOB_HISTORY)
            ]);

            if (jobDetail.job_status == this.commonConstants.JOB.JOB_STATUS.INPROGRESS) {
                jobDetail.driver_last_location = await this.jobAdminModel.fetchObjWithSelectedFields({ 'user_id': jobDetail.driver_id }, ["location", "latitude", "longitude"], this.tableConstants.C2C_USER_LOCATION)
            }

            jobDetail.jobTrackList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.image = JSON.parse(element.image);

                if (element.image) {
                    element.image.forEach((e, i) => {
                        element.image[i] = element.image[i] ? `${process.env.S3_BASE_PATH}${folderPath}/${element.image[i]}` : null;
                    });
                }

                jobDetail.track_job = element.action;
            });

            jobDetail.driverList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id);
            });

            jobDetail.driverCancelList.forEach(element => {
                element.driver_id = this.commonHelpers.encrypt(element.driver_id);
            });

            jobDetail.stops = JSON.parse(jobDetail.stops)
            jobDetail.id = this.commonHelpers.encrypt(jobDetail.id)
            jobDetail.payment_summary = JSON.parse(jobDetail.payment_summary)

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', jobDetail)

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async assignDriverList(req) {
        try {

            var jobId = this.commonHelpers.decrypt(req.body.job_id),
                jobData = await this.jobAdminModel.fetchFirstObj({ 'id': jobId }, this.tableConstants.C2C_JOBS);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            /** Check vehicle type id */
            const fetchExistingVehicleTypeId = await this.commonJobModel.fetchFirstObj({ "id": jobData.vehicle_type_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_VEHICLE_INFOS);

            jobData.size = fetchExistingVehicleTypeId.size;
            /** Check helper id */
            const fetchExistingHelperId = await this.commonJobModel.fetchFirstObj({ "id": jobData.helper_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.HEPLERS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            jobData.helper_value_code = fetchExistingHelperId.value_code;
            jobData.vehicle_type_id = this.commonHelpers.encrypt(jobData.vehicle_type_id)
            jobData.category_type_id = this.commonHelpers.encrypt(jobData.category_id)
            jobData.helper_id = this.commonHelpers.encrypt(jobData.helper_id)
            jobData.source_floor_id = this.commonHelpers.encrypt(jobData.source_floor_id)
            jobData.destination_floor_id = this.commonHelpers.encrypt(jobData.destination_floor_id)

            var driverList = await this.commonJobModel.getDriverList(jobData, '', 1);

            if (driverList) {
                for (let index = 0; index < driverList.length; index++) {
                    const element = driverList[index];

                    delete element.time_slots;
                    delete element.radius;
                    delete element.distance;
                    delete element.user_doc_status;
                }
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', driverList);

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /*
    Function to assign job to driver
    @requestData request req body
   */
    async assignJob(reqParam, requestData, req) {
        try {

            // Decrypt the job_id from the request parameters
            const jobId = this.commonHelpers.decrypt(reqParam.job_id);

            // Split and trim driver IDs
            const driverIds = requestData.driver_id.split(',').map(id => id.trim());

            // Define conditions for fetching job data details
            //const where = { id: jobId, request_status: this.commonConstants.JOB.REQUEST_STATUS.REJECT_DRIVER };
            const where = { id: jobId };
            const whereNot = {};

            // Fetch job details from the database
            const jobData = await this.jobAdminModel.fetchObjWithSingleRecord(where, ["request_status"], this.tableConstants.C2C_JOBS, whereNot);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            for (const driver of driverIds) {
                let driverId = this.commonHelpers.decrypt(driver);

                const driverData = await this.jobAdminModel.fetchObjWithSingleRecord({ id: driverId, user_role: 'driver' }, ["first_name"], this.tableConstants.C2C_USERS);

                if (!driverData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
                }
            }

            for (const driver of driverIds) {
                let driverId = this.commonHelpers.decrypt(driver);

                const insertData = { job_id: jobId, driver_id: driverId, created_at: this.DateTimeUtil.getCurrentTimeObjForDB() };

                await this.jobAdminModel.createObj(insertData, this.tableConstants.C2C_JOB_ASSIGNMENTS);

                let userData = await this.jobAdminModel.fetchFirstObj({ id: req.user.user_id }, this.tableConstants.C2C_ADMIN);

                const notificationData = {
                    "sender_id": userData.id,
                    "receiver_id": driverId,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobId,
                    "title": "Job offer",
                    "action": "job_offer",
                    "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_OFFER")}`,
                };

                await this.commonHelpers.setNotification(notificationData);
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
    Function to cancel job
    @requestData request req body
   */
    async cancelJob(reqParam, requestData, reqUser) {
        try {

            // Decrypt the job_id from the request parameters
            const jobId = this.commonHelpers.decrypt(reqParam.job_id),
                userId = reqUser.user_id;

            // Define conditions for fetching job data details
            const where = { 'id': jobId };

            // Fetch job details from the database
            let jobData = await this.jobAdminModel.fetchObjWithSingleRecord(where, ["job_status", "amount", "user_id", "driver_id", "payment_summary", "payment_intent", "request_status", "is_admin_created"], this.tableConstants.C2C_JOBS);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.PENDING && jobData.job_status != this.commonConstants.JOB.JOB_STATUS.INPROGRESS) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CANT_CANCEL_THIS_JOB')
            }

            if (jobData.is_admin_created != this.commonConstants.STATUS.YES) {

                jobData.payment_summary = JSON.parse(jobData.payment_summary);

                const refund = await this.StripeLib.refundAmount(jobData.payment_intent, jobData.payment_summary[0].total_amount);

                if (refund.status == false) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'REFUND_PAYMENT_IS_INCOMPLETE')
                }
            }

            const updateCondition = { "job_status": this.commonConstants.JOB.JOB_STATUS.CANCLE_BY_ADMIN, "payment_status": this.commonConstants.JOB.PAYMENT_STATUS.REFUNDED }

            let updateResult = await this.jobAdminModel.updateObj(updateCondition, { id: jobId }, this.tableConstants.C2C_JOBS);

            await this.jobAdminModel.deleteObj({ 'type_id': jobId, 'receiver_type': this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER, 'type': this.commonConstants.NOTIFICATION_TYPE.JOB }, this.tableConstants.C2C_NOTIFICATIONS);

            const notificationData = {
                "sender_id": userId,
                "receiver_id": jobData.user_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Job cancel",
                "action": "job_cancel",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_CANCELLED_BY_ADMIN")}`,
            };

            await this.commonHelpers.setNotification(notificationData);

            if (jobData.driver_id && jobData.request_status == this.commonConstants.JOB.REQUEST_STATUS.ACCEPT) {
                const notificationData = {
                    "sender_id": userId,
                    "receiver_id": jobData.driver_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobId,
                    "title": "Job cancel",
                    "action": "job_cancel",
                    "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_CANCELLED_BY_ADMIN")}`,
                };

                await this.commonHelpers.setNotification(notificationData);
            }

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
    Function to remove assigned user
    @requestData request req body
   */
    async removeAssignedUser(reqParam, req) {
        try {

            // Decrypt the id from the request parameters
            const id = this.commonHelpers.decrypt(reqParam.id);

            // Define conditions for fetching details
            const where = { 'id': id };

            // Fetch details from the database
            const getData = await this.jobAdminModel.fetchObjWithSingleRecord(where, ["id", "driver_id", "job_id"], this.tableConstants.C2C_JOB_ASSIGNMENTS);

            if (!getData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_ID')
            }

            await this.jobAdminModel.deleteObj(where, this.tableConstants.C2C_JOB_ASSIGNMENTS);

            let userData = await this.jobAdminModel.fetchFirstObj({ id: req.user.user_id }, this.tableConstants.C2C_ADMIN);

            const notificationData = {
                "sender_id": userData.id,
                "receiver_id": getData.driver_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": getData.job_id,
                "title": "Job unassigned",
                "action": "job_unassigned",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_UNASSIGNED")}`,
            };

            await this.commonHelpers.setNotification(notificationData);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
   Function to update job amount
   @requestData request req body
  */
    async updateJobAmount(reqParam, requestData, reqUser) {
        try {

            // Decrypt the job_id from the request parameters
            const jobId = this.commonHelpers.decrypt(reqParam.job_id),
                amount = parseFloat(requestData.amount).toFixed(2),
                commission = requestData.commission;

            // Define conditions for fetching job data details
            const where = { 'id': jobId };

            // Fetch job details from the database
            const jobData = await this.jobAdminModel.fetchObjWithSingleRecord(where, ["id", "payment_summary", "job_status", "driver_id"], this.tableConstants.C2C_JOBS);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if ((jobData.job_status != this.commonConstants.JOB.JOB_STATUS.PENDING) && (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CANT_UPATE_AMOUNT')
            }

            var updateData = JSON.parse(jobData.payment_summary);
            updateData[0].admin_amount = amount;
            updateData[0].new_admin_commission = commission;

            await this.jobAdminModel.updateObj({ 'payment_summary': JSON.stringify(updateData) }, where, this.tableConstants.C2C_JOBS);
            jobData.payment_summary = JSON.parse(jobData.payment_summary);

            let insertData = {
                'job_id': jobId,
                'type': this.commonConstants.JOB_HISTORY_TYPE.PRICE_UPDATE,
                'amount': (!jobData.payment_summary[0].admin_amount) ? jobData.payment_summary[0].amount : jobData.payment_summary[0].admin_amount,
                'commission': (!jobData.payment_summary[0].new_admin_commission) ? jobData.payment_summary[0].admin_commission : jobData.payment_summary[0].new_admin_commission,
                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB()
            }

            await this.jobAdminModel.createObj(insertData, this.tableConstants.C2C_JOB_HISTORY);

            let userData = await this.jobAdminModel.fetchFirstObj({ id: reqUser.user_id }, this.tableConstants.C2C_ADMIN);

            if (jobData.driver_id) {
                const notificationDataForDriver = {
                    "sender_id": userData.id,
                    "receiver_id": jobData.driver_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobId,
                    "title": "Job amount changed",
                    "action": "job_amount_changed ",
                    "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_AMOUNT_UPDATED")}`,
                };

                await this.commonHelpers.setNotification(notificationDataForDriver);
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
  Function to release payment
  @requestData request req body
 */
    async paymentRelease(requestData, requestUser) {
        try {

            // Decrypt the job_id from the request parameters
            const jobId = (requestData.job_id).split(',');

            for (let index = 0; index < jobId.length; index++) {
                const element = this.commonHelpers.decrypt(jobId[index]);

                // Define conditions for fetching job data details
                const where = { 'id': element };

                // Fetch job details from the database
                const jobData = await this.jobAdminModel.fetchObjWithSingleRecord(where, ["id", "payment_release", "driver_id", "job_status"], this.tableConstants.C2C_JOBS);

                if (!jobData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
                }
                if (jobData.payment_release == this.commonConstants.JOB.PAYMENT_STATUS.RELEASE_PAYMENT) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PAYMENT_ALREADY_RELEASED')
                }

                if (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.COMPLETE) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_IS_INCOMPLETE')
                }

                await this.jobAdminModel.updateObj({ 'payment_release': this.commonConstants.JOB.PAYMENT_STATUS.RELEASE_PAYMENT }, where, this.tableConstants.C2C_JOBS);

                var notificationData = {
                    "sender_id": requestUser.user_id,
                    "receiver_id": jobData.driver_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": element,
                    "title": "Payment released",
                    "action": "payment_released",
                    "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_PAYMENT_RELEASED")}`,
                }
                await this.commonHelpers.setNotification(notificationData);

            }


            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /**
     * Function to unassign job
     * @param {*} req 
     */
    async unassignJob(req) {
        try {
            let jobId = this.commonHelpers.decrypt(req.params.job_id),
                jobData = await this.jobAdminModel.fetchFirstObj({ 'id': jobId }, this.tableConstants.C2C_JOBS);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.PENDING) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CANT_UNASSIGN_JOB')
            }

            await this.jobAdminModel.updateObj({ 'driver_id': null, 'job_status': this.commonConstants.JOB.JOB_STATUS.PENDING, 'request_status': this.commonConstants.JOB.REQUEST_STATUS.PENDING }, { id: jobId }, this.tableConstants.C2C_JOBS);

            await this.jobAdminModel.deleteObj({ 'type_id': jobId, 'type': this.commonConstants.NOTIFICATION_TYPE.JOB }, this.tableConstants.C2C_NOTIFICATIONS);

            let userData = await this.jobAdminModel.fetchFirstObj({ id: req.user.user_id }, this.tableConstants.C2C_ADMIN);

            const notificationData = {
                "sender_id": userData.id,
                "receiver_id": jobData.driver_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Job unassigned",
                "action": "job_unassigned",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_UNASSIGNED")}`,
            };

            await this.commonHelpers.setNotification(notificationData);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /**
     * Function to unassign job
     * @param {*} req 
     */
    async refundJobAmount(req) {
        try {
            let jobId = this.commonHelpers.decrypt(req.params.job_id),
                jobData = await this.jobAdminModel.fetchFirstObj({ 'id': jobId }, this.tableConstants.C2C_JOBS);

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.CANCLE_CUSTOMER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_IS_NOT_CANCELLED_BY_CUSTOMER')
            }

            jobData.payment_summary = JSON.parse(jobData.payment_summary);

            const refund = await this.StripeLib.refundAmount(jobData.payment_intent, jobData.payment_summary[0].total_amount);

            if (refund.status == false) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'REFUND_PAYMENT_IS_INCOMPLETE')
            }

            await this.jobAdminModel.updateObj({ "payment_status": this.commonConstants.JOB.PAYMENT_STATUS.REFUNDED }, { id: jobId }, this.tableConstants.C2C_JOBS);

            let userData = await this.jobAdminModel.fetchFirstObj({ id: req.user.user_id }, this.tableConstants.C2C_ADMIN);

            const notificationData = {
                "sender_id": userData.id,
                "receiver_id": jobData.user_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Job amount refunded",
                "action": "job_amount_refunded",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_AMOUNT_REFUNDED")}`,
            };

            await this.commonHelpers.setNotification(notificationData);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /**
     * Function to reschedule job
     * @param {*} req 
     */
    async rescheduleJob(req) {
        try {
            let jobId = this.commonHelpers.decrypt(req.params.job_id),
                jobData = await this.jobAdminModel.fetchFirstObj({ 'id': jobId }, this.tableConstants.C2C_JOBS),
                availability_date = req.body.availability_date,
                availability_time = req.body.availability_time;

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if ((jobData.job_status != this.commonConstants.JOB.JOB_STATUS.PENDING) && (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.CANCEL_DRIVER)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CANT_UPDATE_JOB_DATE_TIME')
            }

            await this.jobAdminModel.updateObj({ "availability_date": availability_date, "availability_time": availability_time }, { id: jobId }, this.tableConstants.C2C_JOBS);

            let userData = await this.jobAdminModel.fetchFirstObj({ id: req.user.user_id }, this.tableConstants.C2C_ADMIN);

            const notificationData = {
                "sender_id": userData.id,
                "receiver_id": jobData.user_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Job rescheduled",
                "action": "job_rescheduled",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_RESCHEDULED")}`,
            };

            if (jobData.driver_id) {

                const notificationDataForDriver = {
                    "sender_id": userData.id,
                    "receiver_id": jobData.driver_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                    "type_id": jobId,
                    "title": "Job rescheduled",
                    "action": "job_rescheduled",
                    "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_RESCHEDULED")}`,
                };

                await this.commonHelpers.setNotification(notificationDataForDriver);
            }
            await this.commonHelpers.setNotification(notificationData);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    async driverShufflingList(req) {
        try {

            var jobId = this.commonHelpers.decrypt(req.params.job_id),
                jobData = await this.jobAdminModel.fetchFirstObj({ 'id': jobId }, this.tableConstants.C2C_JOBS),
                new_location = req.body.new_location,
                new_latitude = req.body.new_latitude,
                new_longitude = req.body.new_longitude,
                currentDate = new Date();

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            /** Check vehicle type id */
            const fetchExistingVehicleTypeId = await this.commonJobModel.fetchFirstObj({ "id": jobData.vehicle_type_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_VEHICLE_INFOS);

            jobData.size = fetchExistingVehicleTypeId.size;
            /** Check helper id */
            const fetchExistingHelperId = await this.commonJobModel.fetchFirstObj({ "id": jobData.helper_id, "data_ref_key": this.commonConstants.MASTER_DATA_TYPE.HEPLERS, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_MASTER_DATA);

            jobData.helper_value_code = fetchExistingHelperId.value_code;
            jobData.vehicle_type_id = this.commonHelpers.encrypt(jobData.vehicle_type_id)
            jobData.category_type_id = this.commonHelpers.encrypt(jobData.category_id)
            jobData.helper_id = this.commonHelpers.encrypt(jobData.helper_id)
            jobData.source_floor_id = this.commonHelpers.encrypt(jobData.source_floor_id)
            jobData.destination_floor_id = this.commonHelpers.encrypt(jobData.destination_floor_id)
            jobData.source_location = new_location
            jobData.source_latitude = Number(new_latitude)
            jobData.source_longitude = Number(new_longitude)
            jobData.availability_date = currentDate
            jobData.availability_time = this.DateTimeUtil.getLocalCurrentTime()

            var driverList = await this.commonJobModel.getDriverList(jobData, '', 1);

            if (driverList) {
                for (let index = 0; index < driverList.length; index++) {
                    const element = driverList[index];

                    if (element.id == this.commonHelpers.encrypt(jobData.driver_id)) {
                        driverList.splice(index, 1);
                        // Since we are deleting the element, adjust the index
                        index--;
                        continue;
                    }

                    delete element.time_slots;
                    delete element.radius;
                    delete element.distance;
                    delete element.user_doc_status;
                }
            }

            await this.commonJobModel.deleteObj({ job_id: jobId, driver_id: null }, this.tableConstants.C2C_JOB_SHUFFLING);

            let insertData = {
                job_id: jobId,
                new_location: new_location,
                new_latitude: new_latitude,
                new_longitude: new_longitude,
                created_at: this.DateTimeUtil.getCurrentTimeObjForDB()
            }

            await this.commonJobModel.createObj(insertData, this.tableConstants.C2C_JOB_SHUFFLING);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', driverList);

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async driverShufflingProcess(req) {
        try {
            var jobId = this.commonHelpers.decrypt(req.params.job_id),
                jobData = await this.jobAdminModel.fetchFirstObj({ 'id': jobId }, this.tableConstants.C2C_JOBS),
                driverId = this.commonHelpers.decrypt(req.body.driver_id),
                driverData = await this.jobAdminModel.fetchFirstObj({ 'id': driverId }, this.tableConstants.C2C_USERS),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            const amount = parseFloat(req.body.amount).toFixed(2),
                commission = req.body.commission;

            if (!jobData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID')
            }

            if (jobData.job_status != this.commonConstants.JOB.JOB_STATUS.INPROGRESS) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'JOB_HAVENT_STARTED_YET')
            }

            if (!driverData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
            }

            var jobDriverData = await this.jobAdminModel.fetchLastObj({ 'job_id': jobId }, this.tableConstants.C2C_JOB_SHUFFLING);

            if (!jobDriverData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CANT_PROCEED_WITH_THIS_DRIVER')
            }
            else if (jobDriverData.driver_id && jobDriverData.driver_id == driverId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ALREADY_ASSIGNED')
            }
            else if (jobDriverData.driver_id && jobDriverData.driver_id != driverId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ANOTHER_DRIVER_ALREADY_ASSIGNED')
            }
          
            jobData.payment_summary = JSON.parse(jobData.payment_summary);

            var lastJobTrackData = await this.jobAdminModel.fetchLastObj({ 'job_id': jobId }, this.tableConstants.C2C_JOB_TRACKS);

            await this.jobAdminModel.updateObj({ 'job_track_id': !lastJobTrackData ? null : lastJobTrackData.id, 'driver_id': jobData.driver_id }, { 'job_id': jobId }, this.tableConstants.C2C_JOB_SHUFFLING);

            let updateObj = {
                driver_id: driverId,
                new_location: jobDriverData.new_location,
                new_latitude: jobDriverData.new_latitude,
                new_longitude: jobDriverData.new_longitude
            }

            //case for update price
            if( amount && commission ) {
                var updateData = jobData.payment_summary;
                updateData[0].admin_amount = amount;
                updateData[0].new_admin_commission = commission;

                updateObj.payment_summary =  JSON.stringify(updateData)

                let insertData = {
                    'job_id': jobId,
                    'type': this.commonConstants.JOB_HISTORY_TYPE.PRICE_UPDATE,
                    'amount': (!jobData.payment_summary[0].admin_amount) ? jobData.payment_summary[0].amount : jobData.payment_summary[0].admin_amount,
                    'commission': (!jobData.payment_summary[0].new_admin_commission) ? jobData.payment_summary[0].admin_commission : jobData.payment_summary[0].new_admin_commission,
                    'created_at': this.DateTimeUtil.getCurrentTimeObjForDB()
                }

                await this.jobAdminModel.createObj(insertData, this.tableConstants.C2C_JOB_HISTORY);
            }

          
            await this.jobAdminModel.updateObj(updateObj, { 'id': jobId }, this.tableConstants.C2C_JOBS);

            await this.jobAdminModel.deleteObj({ 'type_id': jobId, 'type': this.commonConstants.NOTIFICATION_TYPE.JOB }, this.tableConstants.C2C_NOTIFICATIONS);

            let userData = await this.jobAdminModel.fetchFirstObj({ id: req.user.user_id }, this.tableConstants.C2C_ADMIN);

            const notificationDataD = {
                "sender_id": userData.id,
                "receiver_id": driverId,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Direct job",
                "action": "direct_job",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_DIRECT_JOB")}`,
            };

            await this.commonHelpers.setNotification(notificationDataD);

            const notificationDataC = {
                "sender_id": userData.id,
                "receiver_id": jobData.user_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Driver changed",
                "action": "driver_changed",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_DRIVER_CHANGED")}`,
            };

            await this.commonHelpers.setNotification(notificationDataC);

            const notificationDataOd = {
                "sender_id": userData.id,
                "receiver_id": jobData.driver_id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "type": this.commonConstants.NOTIFICATION_TYPE.JOB,
                "type_id": jobId,
                "title": "Job transfer",
                "action": "job_transfer",
                "description": `<strong>Admin</strong> ${localeService.translate("NOTIFY_JOB_TRANSFER")}`,
            };

            await this.commonHelpers.setNotification(notificationDataOd);

            let customerData = await this.jobAdminModel.fetchFirstObj({ id: jobData.user_id }, this.tableConstants.C2C_USERS);

            //Get vehicel Type info
            const selectedColoumm = [
                "vehicle_name",
                "vehicle_description",
                `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH}/', vehicle_image), vehicle_image) AS vehicle_image`
            ]
            const vehicelType = await this.jobAdminModel.fetchObjWithSingleRecord({ id: jobData.vehicle_type_id }, selectedColoumm, this.tableConstants.C2C_VEHICLE_INFOS);

            jobData.availability_date = await this.DateTimeUtil.changeFormat(jobData.availability_date, "YYYY-MM-DD");

            var driver_image = driverData.image == null ? `${this.folderConstants.DEFAULT.USERS_DEFAULT_IMAGE}` : `${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/${driverData.image}`,
                customer_image = customerData.image == null ? `${this.folderConstants.DEFAULT.USERS_DEFAULT_IMAGE}` : `${process.env.S3_BASE_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/${customerData.image}`;
           
            /** Code for email **/
            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: driverData.email, // Receiver email
                subject: 'Job detail ' + process.env.APP_NAME,
                template: 'jobDetail', // The name of the template file i.e jobDetail.handlebars
                context: {
                    driverDetail: driverData,
                    driver_image: driver_image,
                    customer_image: customer_image,
                    customerDetail: customerData,
                    appName: process.env.APP_NAME,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    adminBaseUrl: `${process.env.ASSETS_URL_BASE}/`,
                    jobData: jobData,
                    payment_summary: jobData.payment_summary[0],
                    vehicelType: vehicelType,
                    new_location: jobData.new_location,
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

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

module.exports = jobService;