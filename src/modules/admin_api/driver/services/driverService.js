import { StatusCodes } from "http-status-codes";
import i18n from "~/config/i18n.config";
import Path from "path";

import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

//Driver service
class driverService {

    constructor({ jobAdminService, driverModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, db, PaymentModel, StripeLib }) {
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
        this.PaymentModel = PaymentModel;
        this.StripeLib = StripeLib;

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
        var globalCommission = await this.driverModel.fetchObjWithSingleRecord({ 'option_name': 'commission', 'option_type': 'commission', }, ['option_value'], this.tableConstants.C2C_OPTIONS);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { driverList, loadMore, driverCount, globalCommission: globalCommission.option_value })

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

            [driverData.user_doc, driverData.user_services, driverData.user_vehicle, driverData.colour_info,driverData.priceSettingList, driverData.scheduleList, driverData.bankInfo, driverData.driverServiceStatus] = await Promise.all([

                this.driverModel.fetchObjWithSelectedFieldsRow({ 'user_id': driver_id }, ['id', 'document_type', 'expiry_date', `IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathDoc}/', ducument), ducument) AS document_image`, 'status'], this.tableConstants.C2C_USER_DOCUMENTS),

                this.driverModel.fetchJoinObjWithSelectedFields({ 'driver_id': driver_id, 'service_type': this.commonConstants.SERVICE_TYPE.CATEGORY }, [`${this.tableConstants.C2C_DRIVER_SERVICES}.id`, 'name', 'status'], 'id', this.tableConstants.C2C_CATEGORIES, 'category_id', this.tableConstants.C2C_DRIVER_SERVICES),

          

                // this.driverModel.fetchObjWithSelectedFieldsRow({ 'user_id': driver_id }, ['id', 'licence_plate_number', 'vehicle_description', `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathVeh}/', vehicle_image), vehicle_image) AS vehicle_image`, 'status', 'is_active', 'is_deleted'], this.tableConstants.C2C_USER_VEHICLES, 'id', 'desc'),

                this.driverModel.fetchJoinObjWithSelectedFields({ 'user_id': driver_id, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED }, [`${this.tableConstants.C2C_USER_VEHICLES}.id`, 'licence_plate_number','vehicle_infos_json', `${this.tableConstants.C2C_USER_VEHICLES}.vehicle_description`, `IF(${this.tableConstants.C2C_USER_VEHICLES}.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathVeh}/', ${this.tableConstants.C2C_USER_VEHICLES}.vehicle_image), ${this.tableConstants.C2C_USER_VEHICLES}.vehicle_image) AS vehicle_image`,'year as vehicle_year','vehicle_name as vehicle_type_name','vehicle_type_id','colour_id', `IF(${this.tableConstants.C2C_VEHICLE_INFOS}.vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathVehType}/', ${this.tableConstants.C2C_VEHICLE_INFOS}.vehicle_image), ${this.tableConstants.C2C_VEHICLE_INFOS}.vehicle_image) AS vehicle_type_image`, 'status', `${this.tableConstants.C2C_USER_VEHICLES}.is_active`, 'is_deleted'], 'id', this.tableConstants.C2C_VEHICLE_INFOS, 'vehicle_type_id', this.tableConstants.C2C_USER_VEHICLES),

             
                this.driverModel.fetchJoinObjWithSelectedFields(
                    { 
                        'user_id': driver_id,
                        'is_deleted': this.commonConstants.STATUS.NOT_DELETED,
                    },
                    [
                        `${this.tableConstants.C2C_MASTER_DATA}.id AS colour_id`,
                        `${this.tableConstants.C2C_MASTER_DATA}.value_name AS colour_name`
                    ],
                    'colour_id',
                    this.tableConstants.C2C_USER_VEHICLES,
                    'id',
                    this.tableConstants.C2C_MASTER_DATA
                ),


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
          
            // First encrypt IDs as before
            driverData.user_vehicle.forEach(vehicle => {
                // vehicle.id = this.commonHelpers.encrypt(vehicle.id);
                vehicle.vehicle_type_id = this.commonHelpers.encrypt(vehicle.vehicle_type_id);

                // Find matching colour from colour_info
                const matchedColour = driverData.colour_info.find(colour => colour.colour_id === vehicle.colour_id);

                // Add colour name if found
                if (matchedColour) {
                    vehicle.colour_name = matchedColour.colour_name;
                }
                vehicle.colour_id = this.commonHelpers.encrypt(vehicle.colour_id);

            });

            driverData.priceSettingList.forEach(element => {
                element.vehicle_type_id = this.commonHelpers.encrypt(element.vehicle_type_id)
            });
            driverData.user_services.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });
            delete driverData.colour_info;
            
            var globalCommission = await this.driverModel.fetchObjWithSingleRecord({ 'option_name': 'commission', 'option_type': 'commission', }, ['option_value'], this.tableConstants.C2C_OPTIONS);

            driverData.globalCommission = globalCommission.option_value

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

    /*
        Function to update profile
        @requestData request body data
      */
    async updateProfile(request) {
        try {
            // Get user id
            const requestData = request.body,
                requestFiles = request.files,
                userId = this.commonHelpers.decrypt(request.params.driver_id),
               
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;
            // Define query conditions
            const where = { id: userId };
            let uploadProfileImage;

            /** Data for update  **/
            let userDataObj = {
                'first_name': requestData.first_name,
                'last_name': requestData.last_name,
                'dial_code': requestData.dial_code,
                'company_name': !requestData.company_name ? null : requestData.company_name,
                'phone_number': requestData.phone_number,
                'country_code': requestData.country_code,
                'location': requestData.location,
                'longitude': requestData.longitude,
                'latitude': requestData.latitude,
                'email': requestData.email,
                'updated_at': currentTime
            };

            if (!requestData.location) {
                delete userDataObj.location;
            }
            if (!requestData.latitude) {
                delete userDataObj.latitude;
            }
            if (!requestData.longitude) {
                delete userDataObj.longitude;
            }

            // Get user data 
            const userDetail = await this.driverModel.fetchObjWithSingleRecord(where, ['id', 'image'], this.tableConstants.C2C_USERS);

            // user not found response
            if (!userDetail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_FOUND")
            }

            const emailCheck = await this.driverModel.fetchObjWithSingleRecord({ 'email': requestData.email }, ['id', 'is_deleted'], this.tableConstants.C2C_USERS);

            // Email already exist
            if (emailCheck && emailCheck.id != userId && emailCheck.is_deleted == this.commonConstants.STATUS.NO) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "EMAIL_EXIST")
            }

            // Check file is empty or not 
            if (requestFiles) {

                // Handle file uploading
                const profileImage = requestFiles?.profile_image;

                //Checking image size 
                if (Math.round(profileImage.size) >= this.commonConstants.USER_PROFILE.MAX_ALLOW_SIZE) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PROFILE_PICTURE_SIZE_LIMIT')
                }

                /** Checking extension for vehicle image */
                const extensionName = Path.extname(profileImage.name).toLowerCase(),
                    allowedExtention = this.commonConstants.USER_PROFILE.ALLOW_EXTENSIONS;

                if (!allowedExtention.includes(extensionName)) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PROFILE_INVALID_EXTENTION')
                }
                /** Upload profile image **/
                uploadProfileImage = await this.FileUpload.uploadToS3(profileImage, this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH);

                if (userDetail.image) {
                    await this.FileUpload.deleteFile(`${this.commonConstants.UPLOAD_PATH}${this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH}/${userDetail.image}`);
                }

                /** If profile image not uploded then return error **/
                if (!uploadProfileImage) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
                }

                userDataObj.image = uploadProfileImage

            }

            //Update data of in user table
            const userResult = await this.driverModel.updateObj(userDataObj, where, this.tableConstants.C2C_USERS);

            //select cloumns
            const selectColumn = [
                'first_name',
                'last_name',
                'dial_code',
                'phone_number',
                'location',
                'longitude',
                'latitude',
                'unique_id',
                'email',
                'company_name',
                'country_code',
                (`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', image), image) AS profile_image`)
            ]

            // Get user data 
            const userInfo = await this.driverModel.fetchObjWithSelectedFieldsRow(where, selectColumn, this.tableConstants.C2C_USERS);

            if (userResult) {
                // return login success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', userInfo)
            }
        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    async saveDocument(requestData, requestFiles, requsetParams) {
        try {

            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = this.commonHelpers.decrypt(requsetParams.driver_id),
                folderPath = this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH,
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();


            // Check file is empty or not 
            if (!requestFiles) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_IMAGE_REQUIRED')
            }

            // Handle file uploading
            const document_image = requestFiles?.document_file;

            //Checking image size 
            if (Math.round(document_image.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_PICTURE_SIZE_LIMIT')
            }

            /** Checking extension for vehicle image */

            const extensionName = Path.extname(document_image.name).toLowerCase(),
                allowedExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

            if (!allowedExtention.includes(extensionName)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_INVALID_EXTENTION')
            }

            const allowedDocName = this.commonConstants.DOCUMENTS.ALLOW_FILES;

            // If any unexpected keys are present, return an error
            if (!allowedDocName.includes(requestData.document_type)) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DOCUMENT_INVALID')
            }

            /** Upload document image **/
            const uploadDocumentImage = await this.FileUpload.uploadToS3(document_image, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);

            /** If document image not uploded then return error **/
            if (!uploadDocumentImage) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
            }

            //Prepare query
            const where = { document_type: requestData.document_type, user_id: userId }
            // Fetch document details from the database
            const driverDocument = await this.driverModel.fetchObjWithSelectedFields(where, ['id'], this.tableConstants.C2C_USER_DOCUMENTS);

            /** Data for insert  **/
            let documentDataObj = {
                'user_id': userId,
                'ducument': uploadDocumentImage,
                'expiry_date': requestData.expiry_date,
                'document_type': requestData.document_type,
            };

            /** If data is present then update */
            if (driverDocument.length > 0) {
                try {
                    //Assing updated_at and status in documentDataObj
                    documentDataObj.updated_at = currentTime;
                    documentDataObj.status = this.commonConstants.DOCUMENTS.STATUS.APPROVED;

                    //Update driver document data
                    let updateResult = await this.driverModel.updateObj(documentDataObj, where, this.tableConstants.C2C_USER_DOCUMENTS);

                    //Fetch document image
                    const document = await this.driverModel.fetchObjWithSelectedFieldsRow(where, [`IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', ducument), ducument) AS document_image`], this.tableConstants.C2C_USER_DOCUMENTS);

                    if (updateResult) {

                        let driverData = await this.driverModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS),
                            adminData = await this.driverModel.fetchFirstObj({ 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                        /** Code for email to driver */
                        const mailOptions = {
                            from: process.env.SMTP_FROM_MAIL, // Sender address 
                            to: adminData.email, // Receiver email
                            subject: 'Driver document updated ' + process.env.APP_NAME,
                            template: 'driverDocumentsUpdated', // The name of the template file i.e driverDocumentsUpdated.handlebars
                            context: {
                                first_name: driverData.first_name,
                                last_name: driverData.last_name,
                                document_type: requestData.document_type.replace(/_/g, " "),
                                appName: process.env.APP_NAME,
                                logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                                admin_base_url: process.env.ASSETS_URL_BASE,
                                currentYear: currentYear,
                                nextYear: nextYear
                            }
                        };

                        await this.Email.sendEmail(mailOptions);

                        var notificationData = {
                            "sender_id": adminData.id,
                            "receiver_id": userId,
                            "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                            "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                            "type": this.commonConstants.NOTIFICATION_TYPE.USER,
                            "type_id": adminData.id,
                            "title": "Documents updated",
                            "action": "document_updated",
                            "description": `<strong>${driverData.first_name} ${driverData.last_name}</strong> ${localeService.translate("NOTIFY_DOCUMENT_UPDATION")}`,
                        }

                        await this.commonHelpers.setNotification(notificationData);

                        // return success response
                        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { document_image: document[0].document_image })
                    }
                } catch (error) {
                    // Log any errors that occur
                    this.logger.error(error);
                    // Return the error object
                    return error;

                }
            }
            try { // Save document 

                //Assing created_at in documentDataObj
                documentDataObj.created_at = currentTime;

                // Insert documeny data
                const documentData = await this.driverModel.createObj(documentDataObj, this.tableConstants.C2C_USER_DOCUMENTS);

                //Fetch document image
                const document = await this.driverModel.fetchObjWithSelectedFieldsRow({ id: documentData[0] }, [`IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', ducument), ducument) AS document_image`], this.tableConstants.C2C_USER_DOCUMENTS);

                if (documentData) {

                    let driverData = await this.driverModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS),
                        adminData = await this.driverModel.fetchFirstObj({ 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                    /** Code for email to driver */
                    const mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: adminData.email, // Receiver email
                        subject: 'Driver document updated ' + process.env.APP_NAME,
                        template: 'driverDocumentsUpdated', // The name of the template file i.e driverDocumentsUpdated.handlebars
                        context: {
                            first_name: driverData.first_name,
                            last_name: driverData.last_name,
                            document_type: requestData.document_type.replace(/_/g, " "),
                            appName: process.env.APP_NAME,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                            currentYear: currentYear,
                            nextYear: nextYear
                        }
                    };

                    await this.Email.sendEmail(mailOptions);

                    var notificationData = {
                        "sender_id": userId,
                        "receiver_id": adminData.id,
                        "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                        "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                        "type": this.commonConstants.NOTIFICATION_TYPE.USER,
                        "type_id": userId,
                        "title": "Documents updated",
                        "action": "document_updated",
                        "description": `<strong>${driverData.first_name} ${driverData.last_name}</strong> ${localeService.translate("NOTIFY_DOCUMENT_UPDATION")}`,
                    }

                    await this.commonHelpers.setNotification(notificationData);

                    // return success response
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { document_image: document[0].document_image })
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
     Function to save driver vehicle data
     @requestData requestFiles userData data
   */

    async saveVehicleData(requestData, requestFiles, requsetParams) {``
        try {

            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = this.commonHelpers.decrypt(requsetParams.driver_id),
                licence_plate_number = requestData.licence_plate_number,
                vehicle_type_id = await this.commonHelpers.decrypt(requestData.vehicle_type_id),
                vehicle_colour_id = requestData.vehicle_colour_id? await this.commonHelpers.decrypt(requestData.vehicle_colour_id): null,
                vehicle_year = requestData.vehicle_year ? requestData.vehicle_year : null,
                vehicle_infos_json = requestData.vehicle_infos_json,
                vehicle_description = requestData.vehicle_description,
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();


            if (!requestData.driver_vehicle_id) {
                // Check file is empty or not 
                if (!requestFiles) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_IMAGE_REQUIRED')
                }
            }

            /** Vehicle check id */
            const vehicleCheck = await this.driverModel.fetchFirstObj({ 'id': vehicle_type_id, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_VEHICLE_INFOS);

            /** If vehice id not found then return error */
            if (!vehicleCheck) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            /** Check color id exist or not */
            const vehColourIdCheck = await this.driverModel.fetchFirstObj({ 'id': vehicle_colour_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.COLOURS }, this.tableConstants.C2C_MASTER_DATA);

            // /** If vehice color id not found then return error */
            // if (!vehColourIdCheck) {
            //     return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_COLOUR_ID')
            // }

            /** Data for insert  **/
            var vehicleDataObj = {
                'user_id': userId,
                'licence_plate_number': licence_plate_number,
                'vehicle_type_id': vehicle_type_id,
                'colour_id': vehicle_colour_id,
                'year': vehicle_year,
                'vehicle_description': vehicle_description,
                'vehicle_infos_json': vehicle_infos_json,
                'status':this.commonConstants.DOCUMENTS.STATUS.APPROVED

                
            };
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
                const uploadVehicleImage = await this.FileUpload.uploadToS3(vehicle_image, this.commonConstants.VEHICLE.FILE_UPLOAD_PATH);

                /** If vehicle image not uploded then return error **/
                if (!uploadVehicleImage) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
                }
                vehicleDataObj.vehicle_image = uploadVehicleImage
            }

            //Update vehicle data
            if (requestData.driver_vehicle_id) {
                try {
                    const decodedVehicleId = this.commonHelpers.decrypt(requestData.driver_vehicle_id),
                        //Prepare query
                        whereNot = { id: decodedVehicleId },
                        where = { licence_plate_number: licence_plate_number,is_deleted : this.commonConstants.STATUS.NOT_DELETED };

                    if (!decodedVehicleId) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
                    }

                    //Check driver vehicle exits in db or not
                    const driverVehicleData = await this.driverModel.fetchFirstObj(where, this.tableConstants.C2C_USER_VEHICLES, {}, whereNot);
                    console.log('driverVehicleData', driverVehicleData);

                    if (driverVehicleData) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_EXISTS_LICENCE_NUMBER')
                    }

                    //Assing updated_at in emailDataObj
                    vehicleDataObj.updated_at = currentTime;

                    //Update driver vehicle data
                    let updateResult = await this.driverModel.updateObj(vehicleDataObj, { id: decodedVehicleId }, this.tableConstants.C2C_USER_VEHICLES);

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
                const checkVehicleData = await this.driverModel.fetchObjWithSingleRecord({ "licence_plate_number": licence_plate_number, is_deleted : this.commonConstants.STATUS.NOT_DELETED}, ["id"], this.tableConstants.C2C_USER_VEHICLES);

                if (checkVehicleData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_EXISTS_LICENCE_NUMBER')
                }

                //Assing created_at in vehicleDataObj
                vehicleDataObj.created_at = currentTime;
                // Insert vehicle data
                var vehicleData = await this.driverModel.createObj(vehicleDataObj, this.tableConstants.C2C_USER_VEHICLES);

                if (vehicleData) {

                    let driverData = await this.driverModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS),
                        vehicleDetail = await this.driverModel.fetchFirstObj({ 'id': vehicleData[0] }, this.tableConstants.C2C_USER_VEHICLES),
                        adminData = await this.driverModel.fetchFirstObj({ 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                    /** Code for email to driver */
                    const mailOptions = {
                        from: process.env.SMTP_FROM_MAIL, // Sender address 
                        to: adminData.email, // Receiver email
                        subject: 'Driver vehicle updated ' + process.env.APP_NAME,
                        template: 'driverVehicleUpdated', // The name of the template file i.e driverVehicleUpdated.handlebars
                        context: {
                            first_name: driverData.first_name,
                            last_name: driverData.last_name,
                            licence_plate_number: vehicleDetail.licence_plate_number,
                            appName: process.env.APP_NAME,
                            logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                            admin_base_url: process.env.ASSETS_URL_BASE,
                            currentYear: currentYear,
                            nextYear: nextYear
                        }
                    };

                    await this.Email.sendEmail(mailOptions);

                    var notificationData = {
                        "sender_id": userId,
                        "receiver_id": adminData.id,
                        "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                        "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                        "type": this.commonConstants.NOTIFICATION_TYPE.USER,
                        "type_id": userId,
                        "title": "Driver vehicle updated",
                        "action": "driver_vehicle_updated",
                        "description": `<strong>${driverData.first_name} ${driverData.last_name}</strong> ${localeService.translate("NOTIFY_VEHICLE_UPDATION")}`,
                    }

                    await this.commonHelpers.setNotification(notificationData);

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
      Function to delete driver vehicle
      @requestData request userData
      @requestData request reqParam
  */
    async deleteVehicle(userData, reqParam) {
        try {

            // Decrypt the driver_vehicle_id from the request parameters
            const driverVehicleId = this.commonHelpers.decrypt(reqParam.driver_vehicle_id);

            // Define conditions for fetching driver vehicle details
            const where = { id: driverVehicleId };

            // Fetch vehicle details from the database
            const vehicleData = await this.driverModel.fetchObj(where, this.tableConstants.C2C_USER_VEHICLES);

            if (vehicleData.length <= 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            // update data from db
            const deleteDriverVehicle = await this.driverModel.updateObj({ is_deleted: this.commonConstants.STATUS.DELETED }, where, this.tableConstants.C2C_USER_VEHICLES);

            if (deleteDriverVehicle) {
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
    }


      async connectedAccountDetails(req) {
        let driver_id = this.commonHelpers.decrypt(req.params.driver_id)
        try {
            
            // fetch user details
            const condition = { "id": driver_id };
            const fetchColumn = ["email, stripe_connected_id"];
            
            const userDetails = await this.PaymentModel.fetchObjWithSingleRecord(condition, fetchColumn, this.tableConstants.C2C_USERS);
            
            const response = {};
                if (!userDetails?.stripe_connected_id) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'NO_CONNECTED_ACCOUNT')
                }
            
                const stripeResponse = await this.StripeLib.retrieveAccountDetails(userDetails.stripe_connected_id);
                if (!stripeResponse.status) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_RETRIVE_ACCOUNT');
                }
                
                response.account = {
                    payouts_enabled: stripeResponse?.data.payouts_enabled,
                    external_accounts: stripeResponse?.data.external_accounts.data
                };
          

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);
        } catch (error) {
            this.logger.error('Error to retrieve connected account details: ', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }


}

module.exports = driverService;