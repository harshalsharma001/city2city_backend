import { StatusCodes } from "http-status-codes";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

//Driver service
class driverService {

    constructor({ jobAdminService, driverModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, db }) {
        this.driverModel = driverModel;
        this.jobAdminService = jobAdminService;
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
        this.db = db;
    }

    async driverList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit,
                search = req.query.search,
                filter_by_doc = req.query.filter_by_doc,
                rating_from = req.query.rating_from,
                rating_to = '5';

            let totalData = offset + limit,
                loadMore = false,
                list_type = req.query.list_type,
                where = {
                    'user_role': this.commonConstants.USER_TYPE.DRIVER,
                    'is_deleted': this.commonConstants.STATUS.NOT_DELETED
                };

            if (list_type == this.commonConstants.DELETED_ACCOUNT) {
                where.is_deleted = this.commonConstants.STATUS.DELETED
            }

    let isRemovePagination = req.query.isRemovePagination == 1;

    let driverList, driverCount;

    if (isRemovePagination) {
      driverList = await this.driverModel.fetchDriverList(where, filter_by_doc, rating_from, rating_to, search, null, null, this.tableConstants.C2C_USERS);
    } else {
      [driverList, driverCount] = await Promise.all([
        this.driverModel.fetchDriverList(where, filter_by_doc, rating_from, rating_to, search, limit, offset, this.tableConstants.C2C_USERS),
        this.driverModel.fetchDriverList(where, filter_by_doc, rating_from, rating_to, search, limit, offset, this.tableConstants.C2C_USERS, 1)
      ]);
    }


            driverList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.rating = JSON.parse(element.rating)
            });

            if (!isRemovePagination && totalData < driverCount) {
              loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { driverList, loadMore, driverCount })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async driverDetails(req) {
        try {

            let driver_id = this.commonHelpers.decrypt(req.body.driver_id),
                folderPathDoc = this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH,
                folderPathVeh = this.commonConstants.VEHICLE.FILE_UPLOAD_PATH,
                folderPathVehType = this.commonConstants.VEHICLE_TYPE.FILE_UPLOAD_PATH;

            let driverData = await this.driverModel.fetchDriverDetails(driver_id, this.tableConstants.C2C_USERS);
            driverData.rating = JSON.parse(driverData.rating);

            [driverData.user_doc, driverData.user_services, driverData.user_vehicle, driverData.priceSettingList, driverData.scheduleList, driverData.bankInfo, driverData.driverServiceStatus] = await Promise.all([

                this.driverModel.fetchObjWithSelectedFieldsRow({ 'user_id': driver_id }, ['id', 'document_type', 'expiry_date', `IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathDoc}/', ducument), ducument) AS document_image`, 'status'], this.tableConstants.C2C_USER_DOCUMENTS),

                this.driverModel.fetchJoinObjWithSelectedFields({ 'driver_id': driver_id, 'service_type': this.commonConstants.SERVICE_TYPE.CATEGORY }, [`${this.tableConstants.C2C_DRIVER_SERVICES}.id`, 'name', 'status'], 'id', this.tableConstants.C2C_CATEGORIES, 'category_id', this.tableConstants.C2C_DRIVER_SERVICES),

                // this.driverModel.fetchObjWithSelectedFieldsRow({ 'user_id': driver_id }, ['id', 'licence_plate_number', 'vehicle_description', `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathVeh}/', vehicle_image), vehicle_image) AS vehicle_image`, 'status', 'is_active', 'is_deleted'], this.tableConstants.C2C_USER_VEHICLES, 'id', 'desc'),

                this.driverModel.fetchJoinObjWithSelectedFields({ 'user_id': driver_id, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED }, [`${this.tableConstants.C2C_USER_VEHICLES}.id`, 'licence_plate_number', `${this.tableConstants.C2C_USER_VEHICLES}.vehicle_description`, `IF(${this.tableConstants.C2C_USER_VEHICLES}.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathVeh}/', ${this.tableConstants.C2C_USER_VEHICLES}.vehicle_image), ${this.tableConstants.C2C_USER_VEHICLES}.vehicle_image) AS vehicle_image`, 'vehicle_name as vehicle_type_name', `IF(${this.tableConstants.C2C_VEHICLE_INFOS}.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathVehType}/', ${this.tableConstants.C2C_VEHICLE_INFOS}.vehicle_image), ${this.tableConstants.C2C_VEHICLE_INFOS}.vehicle_image) AS vehicle_type_image`, 'status', `${this.tableConstants.C2C_USER_VEHICLES}.is_active`, 'is_deleted'], 'id', this.tableConstants.C2C_VEHICLE_INFOS, 'vehicle_type_id', this.tableConstants.C2C_USER_VEHICLES),

                // Fetch price setting list based on the query conditions
                this.driverModel.fetchJoinObjWithSelectedFields({ 'driver_id': driver_id }, ['vehicle_type_id', 'vehicle_name', 'price_type', 'price_value'], 'id', this.tableConstants.C2C_VEHICLE_INFOS, 'vehicle_type_id', this.tableConstants.C2C_DRIVER_PRICE_SETTING),

                this.driverModel.fetchObjWithSelectedFields({ 'driver_id': driver_id }, ["days", "time_slots", "is_available"], this.tableConstants.C2C_DRIVER_AVAILABILITY),

                this.driverModel.fetchObjWithSelectedFieldsRow({ 'user_id': driver_id }, ['bank_name', 'bank_account_no', 'sort_code'], this.tableConstants.C2C_USER_BANK_DETAILS),

                this.driverModel.fetchAllObjWithConditions({ "driver_id": driver_id }, ['service_type', 'service_enable'], this.tableConstants.C2C_DRIVER_SERVICES, { "service_type": this.commonConstants.SERVICE_TYPE.CATEGORY })

            ]);

            driverData.user_doc.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });
            driverData.user_vehicle.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });
            driverData.priceSettingList.forEach(element => {
                element.vehicle_type_id = this.commonHelpers.encrypt(element.vehicle_type_id)
            });
            driverData.user_services.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { driverData })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async changeDriverDocStatus(req) {
        try {

            let doc_id = this.commonHelpers.decrypt(req.body.doc_id),
                status = req.body.status,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            let docData = await this.driverModel.fetchFirstObj({ 'id': doc_id }, this.tableConstants.C2C_USER_DOCUMENTS);

            if (docData) {

                if (docData.status != 'pending') {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, docData.status == 'rejected' ? 'DOCUMENT_ALREADY_REJECTED' : 'DOCUMENT_ALREADY_APPROVED')
                }

                await this.driverModel.updateObj({ 'status': status, 'updated_at': currentTime }, { 'id': doc_id }, this.tableConstants.C2C_USER_DOCUMENTS);

                let driverData = await this.driverModel.fetchFirstObj({ 'id': docData.user_id }, this.tableConstants.C2C_USERS);

                /** Code for email to driver */
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: driverData.email, // Receiver email
                    subject: 'Document verfication ' + process.env.APP_NAME,
                    template: 'driverDocumentVerfication', // The name of the template file i.e driverDocumentVerfication.handlebars
                    context: {
                        first_name: driverData.first_name,
                        last_name: driverData.last_name,
                        document_type: docData.document_type.replace(/_/g, " "),
                        status: status,
                        appName: process.env.APP_NAME,
                        logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                        admin_base_url: process.env.ASSETS_URL_BASE,
                        currentYear: currentYear,
                        nextYear: nextYear
                    }
                };

                await this.Email.sendEmail(mailOptions);

                var notificationData = {
                    "sender_id": req.user.user_id,
                    "receiver_id": docData.user_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.USER,
                    "type_id": docData.user_id,
                    "title": "Document verification",
                    "action": "document_verification",
                    "description": `<strong>${driverData.first_name} ${driverData.last_name}</strong> ${localeService.translate("NOTIFY_DOCUMENT_VERIFICATION")} ${status}.`,
                }

                await this.commonHelpers.setNotification(notificationData);

                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

            } else {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_DOC_ID')
            }

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async changeUserStatus(req) {
        try {

            let user_id = this.commonHelpers.decrypt(req.body.user_id),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            let userData = await this.driverModel.fetchFirstObj({ 'id': user_id }, this.tableConstants.C2C_USERS);
            const deviceData = {
                'device_token': '',
                'device_id': '',
                'updated_at': currentTime
            },
                whereQuery = {
                    'user_id': user_id
                };

            if (userData) {

                if (userData.is_active == this.commonConstants.STATUS.YES) {
                    await this.driverModel.updateObj({ 'is_active': this.commonConstants.STATUS.NO, 'updated_at': currentTime }, { 'id': user_id }, this.tableConstants.C2C_USERS);
                    await this.driverModel.updateObj(deviceData, whereQuery, this.tableConstants.C2C_USER_DEVICES);
                    return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

                }
                else {
                    await this.driverModel.updateObj({ 'is_active': this.commonConstants.STATUS.YES, 'updated_at': currentTime }, { 'id': user_id }, this.tableConstants.C2C_USERS);
                    return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                }

            } else {
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'USER_NOT_FOUND')
            }

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async changeDriverServiceStatus(req) {
        try {

            let id = this.commonHelpers.decrypt(req.body.id),
                status = req.body.status,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            let driverService = await this.driverModel.fetchFirstObj({ 'id': id }, this.tableConstants.C2C_DRIVER_SERVICES);

            if (driverService) {

                if (driverService.status != 'pending') {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, driverService.status == 'rejected' ? 'USER_SERVICE_ALREADY_REJECTED' : 'USER_SERVICE_ALREADY_APPROVED')
                }

                await this.driverModel.updateObj({ 'status': status, 'updated_at': currentTime }, { 'id': id }, this.tableConstants.C2C_DRIVER_SERVICES);

                let driverData = await this.driverModel.fetchFirstObj({ 'id': driverService.driver_id }, this.tableConstants.C2C_USERS);
                let categoryName = await this.driverModel.fetchFirstObj({ 'id': driverService.category_id }, this.tableConstants.C2C_CATEGORIES);

                /** Code for email to driver */
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: driverData.email, // Receiver email
                    subject: 'Service verfication ' + process.env.APP_NAME,
                    template: 'driverServiceVerfication', // The name of the template file i.e driverServiceVerfication.handlebars
                    context: {
                        first_name: driverData.first_name,
                        last_name: driverData.last_name,
                        categoryName: categoryName.name,
                        status: status,
                        appName: process.env.APP_NAME,
                        logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                        admin_base_url: process.env.ASSETS_URL_BASE,
                        currentYear: currentYear,
                        nextYear: nextYear
                    }
                };

                await this.Email.sendEmail(mailOptions);

                var notificationData = {
                    "sender_id": req.user.user_id,
                    "receiver_id": driverService.driver_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.USER,
                    "type_id": driverService.driver_id,
                    "title": "Service verification",
                    "action": "service_verification",
                    "description": `<strong>${driverData.first_name} ${driverData.last_name}</strong> ${localeService.translate("NOTIFY_SERVICE_VERIFICATION")} ${status}.`,
                }

                await this.commonHelpers.setNotification(notificationData);

                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

            } else {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_USER_SERVICE_ID')
            }

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async changeDriverVehicleStatus(req) {
        try {

            let id = this.commonHelpers.decrypt(req.body.id),
                status = req.body.status,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            let userVehicle = await this.driverModel.fetchFirstObj({ 'id': id }, this.tableConstants.C2C_USER_VEHICLES);

            if (userVehicle) {

                if (userVehicle.status != 'pending') {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, userVehicle.status == 'rejected' ? 'USER_VEHICLE_ALREADY_REJECTED' : 'USER_VEHICLE_ALREADY_APPROVED')
                }

                await this.driverModel.updateObj({ 'status': status, 'updated_at': currentTime }, { 'id': id }, this.tableConstants.C2C_USER_VEHICLES);

                let driverData = await this.driverModel.fetchFirstObj({ 'id': userVehicle.user_id }, this.tableConstants.C2C_USERS);

                /** Code for email to driver */
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: driverData.email, // Receiver email
                    subject: 'Vehicle verfication ' + process.env.APP_NAME,
                    template: 'driverVehicleVerfication', // The name of the template file i.e driverVehicleVerfication.handlebars
                    context: {
                        first_name: driverData.first_name,
                        last_name: driverData.last_name,
                        licence_plate_number: userVehicle.licence_plate_number,
                        status: status,
                        appName: process.env.APP_NAME,
                        logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                        admin_base_url: process.env.ASSETS_URL_BASE,
                        currentYear: currentYear,
                        nextYear: nextYear
                    }
                };

                await this.Email.sendEmail(mailOptions);

                var notificationData = {
                    "sender_id": req.user.user_id,
                    "receiver_id": userVehicle.user_id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "type": this.commonConstants.NOTIFICATION_TYPE.VEHICLE,
                    "type_id": id,
                    "title": "Vehicle verification",
                    "action": "vehicle_verification",
                    "description": `<strong>${driverData.first_name} ${driverData.last_name}</strong> ${localeService.translate("NOTIFY_VEHICLE_VERIFICATION")} ${status}.`,
                }

                await this.commonHelpers.setNotification(notificationData);

                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

            } else {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_USER_VEHICLE_ID')
            }

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async driverReviewList(req) {
        try {

            let page_no = req.query.page_no,
                driver_id = this.commonHelpers.decrypt(req.query.driver_id);
            const folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
            const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit;

            let totalData = offset + limit,
                loadMore = false;

            const [reviewList, reviewCount] = await Promise.all([

                this.driverModel.fetchReviewList({ 'driver_id': driver_id }, [`${this.tableConstants.C2C_REVIEWS_RATINGS}.id`, 'review', 'rating', `${this.tableConstants.C2C_REVIEWS_RATINGS}.created_at`, 'customer_id', 'first_name', 'last_name', 'email', this.db.raw(`CASE WHEN image != "" THEN CONCAT('${process.env.S3_BASE_PATH}${folderPath}/',image) ELSE '${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg' END AS profile_image`)], 'id', this.tableConstants.C2C_USERS, 'customer_id', this.tableConstants.C2C_REVIEWS_RATINGS, limit, offset),

                this.driverModel.fetchReviewList({ 'driver_id': driver_id }, [], 'id', this.tableConstants.C2C_USERS, 'customer_id', this.tableConstants.C2C_REVIEWS_RATINGS, limit, offset, 1)

            ]);

            reviewList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id);
                element.customer_id = this.commonHelpers.encrypt(element.customer_id);
            });

            if (totalData < reviewCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { reviewList, loadMore, reviewCount })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }


      // retrieve commission
    async getDriverCommission(requestData) {
        try {

            const driver_id = this.commonHelpers.decrypt(requestData.driver_id);
            // fetch customer details
            const condition = { "id": driver_id };
            const fetchColumn = ["commission"];
            
            const userDetails = await this.driverModel.fetchObjWithSingleRecord(condition, fetchColumn, this.tableConstants.C2C_USERS);
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', userDetails);
        } catch (error) {
            this.logger.error('Error to  customer details: ', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }


    //  Update Driver Commission Service
    async updateDriverCommission(requestData, requestBody) {

        try {

            const driver_id = this.commonHelpers.decrypt(requestData.driver_id);

            const { commission } = requestBody; // Commission from request body
            const commissionValue = parseFloat(commission);
           // Prepare update data
            const updateData = {
                commission: commissionValue,
                updated_at: this.DateTimeUtil.getCurrentTimeObjForDB(),
            };

            let updateResult = await this.driverModel.updateObj(updateData, { "id": driver_id }, this.tableConstants.C2C_USERS);

            if (updateResult) {
                return await this.commonHelpers.prepareResponse(
                    StatusCodes.OK,
                    "SUCCESS"
                );
            }

            return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR,"UPDATE_FAILED"
            );
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }


      async driverLastLocation(req) {
        try {
            let driverId = req.query.driver_id;

            if (!driverId) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
            }

            let driverData = await this.driverModel.fetchObjWithSingleRecord({ id: driverId, user_role: 'driver' }, ["id"], this.tableConstants.C2C_USERS);

            if (!driverData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVER_ID_NOT_FOUND')
            }

            let driverLocation = await this.driverModel.fetchObjWithSingleRecord({ 'user_id': driverId }, ["location", "latitude", "longitude"], this.tableConstants.C2C_USER_LOCATION);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', driverLocation);

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }


}

module.exports = driverService;