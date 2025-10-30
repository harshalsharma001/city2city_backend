import { StatusCodes } from "http-status-codes";
import Path from "path";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);


class profileService {
    constructor({
        profileModel,
        DateTimeUtil,
        logger,
        commonHelpers,
        FileUpload,
        commonConstants,
        tableConstants,
        BaseModel,
        Email
    }) {
        this.profileModel = profileModel;
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.FileUpload = FileUpload;
        this.tableConstants = tableConstants,
            this.baseModel = BaseModel,
            this.Email = Email;
    }

    /*
      Function to save driver document data
      @requestData requestFiles userData data
    */

    async saveDocument(requestData, requestFiles, userData) {
        try {

            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id,
                folderPath = this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH,
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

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
            const driverDocument = await this.profileModel.fetchObjWithSelectedFields(where, ['id'], this.tableConstants.C2C_USER_DOCUMENTS);

            /** Data for insert  **/
            let documentDataObj = {
                'user_id': userId,
                'ducument': uploadDocumentImage,
                'expiry_date': requestData.expiry_date,
                'document_type': requestData.document_type
            };

            /** If data is present then update */
            if (driverDocument.length > 0) {
                try {
                    //Assing updated_at and status in documentDataObj
                    documentDataObj.updated_at = currentTime;
                    documentDataObj.status = this.commonConstants.DOCUMENTS.STATUS.PENDING;

                    //Update driver document data
                    let updateResult = await this.profileModel.updateObj(documentDataObj, where, this.tableConstants.C2C_USER_DOCUMENTS);

                    //Fetch document image
                    const document = await this.profileModel.fetchObjWithSelectedFieldsRow(where, [`IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', ducument), ducument) AS document_image`], this.tableConstants.C2C_USER_DOCUMENTS);

                    if (updateResult) {

                        let driverData = await this.profileModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS),
                            adminData = await this.profileModel.fetchFirstObj({ 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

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
            }
            try { // Save document 

                //Assing created_at in documentDataObj
                documentDataObj.created_at = currentTime;

                // Insert documeny data
                const documentData = await this.profileModel.createObj(documentDataObj, this.tableConstants.C2C_USER_DOCUMENTS);

                //Fetch document image
                const document = await this.profileModel.fetchObjWithSelectedFieldsRow({ id: documentData[0] }, [`IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', ducument), ducument) AS document_image`], this.tableConstants.C2C_USER_DOCUMENTS);

                if (documentData) {

                    let driverData = await this.profileModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS),
                        adminData = await this.profileModel.fetchFirstObj({ 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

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
        Function to fetch driver document data
        @userData
    */
    async getDocumentList(userData) {
        try {
            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                "user_id": userData.user_id
            }
            // Fetch driver document list based on the query conditions
            const documentData = await this.profileModel.getDocumentData(where);

            let documentList = {};
            // Encrypt vehicle id
            if (documentData) {
                documentList = documentData.map((item) => ({
                    ...item,
                    // Encrypt vehicle id using commonHelpers
                    id: this.commonHelpers.encrypt(item.id)
                }));
            }

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { documentList: documentList })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
      Function to save driver redius data
      @requestData userData data
    */

    async saveRadiusData(requestData, userData) {
        try {
            const userId = userData.user_id;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Prepare query
            const where = { id: userId };

            //update driver radius data into db
            await this.profileModel.updateObj({ radius: requestData.radius }, where, this.tableConstants.C2C_USERS);

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
    Function to fetch driver radius data
    @requestData request user id
  */
    async driverRadiusList(userData) {
        try {
            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                "id": userData.user_id
            };

            // Fetch driver radius data based on the query conditions
            const radiusData = await this.profileModel.fetchObjWithSelectedFields(where, ['radius'], this.tableConstants.C2C_USERS);

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', radiusData[0])

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
      Function to save driver service data
      @requestData userData data
    */

    async saveServiceData(requestData, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id,
                category_ids = requestData.category_ids,
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            //Convert id's into array
            const str = category_ids != undefined && category_ids != "" ? category_ids.replace(", ", ",") : "";
            const categoryIdsArray = str.split(",");
            var decryptedCategoryIdsArray = [];

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            for (const data of categoryIdsArray) {
                const categoryId = this.commonHelpers.decrypt(data)
                decryptedCategoryIdsArray.push(categoryId)
                const checkCategory = await this.profileModel.fetchObjWithSelectedFields({ id: categoryId }, ['id', 'name'], this.tableConstants.C2C_CATEGORIES);
                if (checkCategory.length <= 0) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND")
                }
            }

            // Prepare query
            const where = { driver_id: userId, service_type: this.commonConstants.SERVICE_TYPE.CATEGORY };

            //Check data exits in db or not
            const driverServiceData = await this.profileModel.fetchObjWithSelectedFields(where, ['id', 'category_id'], this.tableConstants.C2C_DRIVER_SERVICES);

            //Update service data
            if (driverServiceData.length > 0) {
                const [serviceIds] = [[]];

                for (const row of driverServiceData) {

                    if (!decryptedCategoryIdsArray.includes(row.category_id)) {
                        // Push other service is's
                        serviceIds.push(row.id);
                    } else {
                        const index = decryptedCategoryIdsArray.indexOf(row.category_id);
                        const x = decryptedCategoryIdsArray.splice(index, 1);
                    }
                }

                //Deleted existing record 
                await this.profileModel.deleteData(this.tableConstants.C2C_DRIVER_SERVICES, serviceIds, "id", { 'service_type': this.commonConstants.SERVICE_TYPE.CATEGORY });
            }

            //Create array 
            const objectsArray = [],
                categoryNameArr = []

            for (let index = 0; index < decryptedCategoryIdsArray.length; index++) {
                const element = decryptedCategoryIdsArray[index];


                //add driver_id, created_at and category_id keys in driver service object
                const serviceDataObj = {
                    driver_id: userId,
                    created_at: currentTime,
                    service_type: this.commonConstants.SERVICE_TYPE.CATEGORY,
                    category_id: element
                }
                objectsArray.push(serviceDataObj);
                var categoryName = await this.profileModel.fetchObjWithSelectedFields({ id: element }, ['name'], this.tableConstants.C2C_CATEGORIES);
                categoryNameArr.push(categoryName);
            }

            //Save driver service data into db
            const saveDriverServiceData = await this.profileModel.batchinsertObjWithIds(objectsArray, this.tableConstants.C2C_DRIVER_SERVICES);

            if (saveDriverServiceData) {

                let driverData = await this.profileModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS),
                    adminData = await this.profileModel.fetchFirstObj({ 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                // const showCategory = categoryNameArr.join(',');
                const showCategory = categoryNameArr.flat().map(item => item.name).join(', ');

                /** Code for email to driver */
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: adminData.email, // Receiver email
                    subject: 'Driver service updated ' + process.env.APP_NAME,
                    template: 'driverServiceUpdated', // The name of the template file i.e driverServiceUpdated.handlebars
                    context: {
                        first_name: driverData.first_name,
                        last_name: driverData.last_name,
                        showCategory: showCategory,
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
                    "title": "Service updated",
                    "action": "service_updated",
                    "description": `<strong>${driverData.first_name} ${driverData.last_name}</strong> ${localeService.translate("NOTIFY_SERVICE_UPDATION")}`,
                }

                await this.commonHelpers.setNotification(notificationData);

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

    /*
    Function to fetch driver service data
    @requestData request user id
  */
    async driverServiceList(userData, req) {
        try {
            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            if (req.query.other_service) {
                // Define query conditions
                const where = {
                    "driver_id": userData.user_id
                }, whereNot = {
                    "service_type": this.commonConstants.SERVICE_TYPE.CATEGORY
                }

                const data = await this.profileModel.fetchAllObjWithConditions(where, ['service_type', 'service_enable'], this.tableConstants.C2C_DRIVER_SERVICES, whereNot);

                // return success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { serviceList: data })

            } else {

                // Define query conditions
                const where = {
                    "driver_id": userData.user_id,
                    "c.is_active": this.commonConstants.CATEGORY.STATUS.ACTIVE,
                    "service_type": this.commonConstants.SERVICE_TYPE.CATEGORY
                };

                // Fetch driver service list based on the query conditions
                const serviceListData = await this.profileModel.getServiceList(where);
                let serviceList = {};
                // Encrypt service id
                if (serviceListData) {
                    serviceList = serviceListData.map((item) => ({
                        ...item,
                        // Encrypt service id using commonHelpers
                        id: this.commonHelpers.encrypt(item.id),
                        category_id: this.commonHelpers.encrypt(item.category_id)
                    }));
                }

                // return success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { serviceList: serviceList })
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

    async saveVehicleData(requestData, requestFiles, userData) {
        try {

            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id,
                licence_plate_number = requestData.licence_plate_number,
                vehicle_type_id = await this.commonHelpers.decrypt(requestData.vehicle_type_id),
                vehicle_colour_id = requestData.vehicle_colour_id? await this.commonHelpers.decrypt(requestData.vehicle_colour_id): null,
                vehicle_year = requestData.vehicle_year ? requestData.vehicle_year : null,
                vehicle_infos_json = requestData.vehicle_infos_json,
                vehicle_description = requestData.vehicle_description,
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            if (!requestData.driver_vehicle_id) {
                // Check file is empty or not 
                if (!requestFiles) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_IMAGE_REQUIRED')
                }
            }

            /** Vehicle check id */
            const vehicleCheck = await this.profileModel.fetchFirstObj({ 'id': vehicle_type_id, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_VEHICLE_INFOS);

            /** If vehice id not found then return error */
            if (!vehicleCheck) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            /** Check color id exist or not */
            const vehColourIdCheck = await this.profileModel.fetchFirstObj({ 'id': vehicle_colour_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.COLOURS }, this.tableConstants.C2C_MASTER_DATA);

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
                'vehicle_infos_json': vehicle_infos_json,
                'vehicle_description': vehicle_description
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
                        where = { licence_plate_number: licence_plate_number };

                    if (!decodedVehicleId) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
                    }

                    //Check driver vehicle exits in db or not
                    const driverVehicleData = await this.profileModel.fetchFirstObj(where, this.tableConstants.C2C_USER_VEHICLES, {}, whereNot);

                    if (driverVehicleData) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_EXISTS_LICENCE_NUMBER')
                    }

                    //Assing updated_at in emailDataObj
                    vehicleDataObj.updated_at = currentTime;

                    //Update driver vehicle data
                    let updateResult = await this.profileModel.updateObj(vehicleDataObj, { id: decodedVehicleId }, this.tableConstants.C2C_USER_VEHICLES);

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
                const checkVehicleData = await this.profileModel.fetchObjWithSingleRecord({ "licence_plate_number": licence_plate_number }, ["id"], this.tableConstants.C2C_USER_VEHICLES);

                if (checkVehicleData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'ALREADY_EXISTS_LICENCE_NUMBER')
                }

                //Assing created_at in vehicleDataObj
                vehicleDataObj.created_at = currentTime;
                // Insert vehicle data
                var vehicleData = await this.profileModel.createObj(vehicleDataObj, this.tableConstants.C2C_USER_VEHICLES);

                if (vehicleData) {

                    let driverData = await this.profileModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS),
                        vehicleDetail = await this.profileModel.fetchFirstObj({ 'id': vehicleData[0] }, this.tableConstants.C2C_USER_VEHICLES),
                        adminData = await this.profileModel.fetchFirstObj({ 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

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
        Function to fetch driver vehicle data
        @userData
    */
    async getVehicleList(userData, reqQuery) {
        try {
            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                "user_id": userData.user_id,
                "is_deleted": this.commonConstants.STATUS.NOT_DELETED
            };

            let page_no = reqQuery.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = 10,
                offset = (page_no - 1) * limit;

            // Fetch driver vehicle list based on the query conditions
            const vehicleListData = await this.profileModel.getVehicleList(where, offset);

            //Fetch user data
            let userInfo = await this.profileModel.getUserData({ "id": userData.user_id });

            // Fetch total count of vehicle 
            const vehicleCount = await this.profileModel.getCount(this.tableConstants.C2C_USER_VEHICLES, where);

            //Add average_rating key 
            userInfo.average_rating = 0;

            let vehicleList = {};
            // Encrypt vehicle id
            if (vehicleListData) {
                vehicleList = vehicleListData.map((item) => ({
                    ...item,
                    // Encrypt vehicle id using commonHelpers
                    id: this.commonHelpers.encrypt(item.id),
                    vehicle_type_id: this.commonHelpers.encrypt(item.vehicle_type_id),
                    colour_id: this.commonHelpers.encrypt(item.colour_id)
                }));
            }

            const totalData = offset + limit;
            let loadMore = false;
            if (totalData < vehicleCount) {
                loadMore = true;
            }
            //Add vehicle data info
            userInfo.vehicleList = vehicleList;
            userInfo.loadMore = loadMore;
            userInfo.count = vehicleCount;

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', userInfo)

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

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching driver vehicle details
            const where = { id: driverVehicleId };

            // Fetch vehicle details from the database
            const vehicleData = await this.profileModel.fetchObj(where, this.tableConstants.C2C_USER_VEHICLES);

            if (vehicleData.length <= 0) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')
            }

            // update data from db
            const deleteDriverVehicle = await this.profileModel.updateObj({ is_deleted: this.commonConstants.STATUS.DELETED }, where, this.tableConstants.C2C_USER_VEHICLES);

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

    /*
      Function to save driver schedule data
      @requestData userData data
    */

    async savePriceData(requestData, userData) {
        try {
            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }
            // Check if price_settng_json is a valid JSON
            let isJson = await this.commonHelpers.isValidJson(
                requestData.price_setting
            );

            // Return response if price_settng_item is not in a valid JSON format
            if (!isJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "PRICE_SETTING_DATA_NOT_JSON_FORMAT")
            }

            //parse the price setting json data
            const jsonData = JSON.parse(requestData.price_setting),
                vehicleTypeId = this.commonHelpers.decrypt(requestData.vehicle_type_id),

                //prepare query for fetch driver vehicle data
                whereVehicle = { vehicle_type_id: vehicleTypeId, user_id: userId, is_deleted: this.commonConstants.STATUS.NOT_DELETED };

            // //Check user vehicle exists or not according to vehicle type
            // const uservehicleData = await this.profileModel.fetchObjWithSingleRecord(whereVehicle, ['id'], this.tableConstants.C2C_USER_VEHICLES);

            // if (!uservehicleData) {
            //     return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PLEASE_ADD_VEHICLE')
            // }

            // Prepare query
            const where = { driver_id: userId, vehicle_type_id: vehicleTypeId };

            //Check id exits in db or not
            const PriceSettingData = await this.profileModel.fetchObjWithSelectedFields(where, ['id', 'price_type', 'price_value'], this.tableConstants.C2C_DRIVER_PRICE_SETTING);

            //Update price data
            if (PriceSettingData.length > 0) {
                const [priceSettingIds] = [[]];

                for (const row of PriceSettingData) {
                    // Push other properties unconditionally
                    priceSettingIds.push(row.id);
                }

                //Deleted existing record 
                await this.profileModel.deleteData(this.tableConstants.C2C_DRIVER_PRICE_SETTING, priceSettingIds, "id");
            }

            const priceSetting = jsonData.map((item) => ({
                ...item,
                //add driver_id, created_at keys in driver price setting object
                driver_id: userId,
                created_at: currentTime,
                vehicle_type_id: vehicleTypeId
            }));

            //Save driver price setting data into db
            const savePriceSettingData = await this.profileModel.batchinsertObjWithIds(priceSetting, this.tableConstants.C2C_DRIVER_PRICE_SETTING);

            if (savePriceSettingData) {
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

    /*
    Function to fetch price setting data
    @requestData request user id
    @reqQuery request page_no
  */
    async priceSettingList(reqQuery, userData) {
        try {

            // Decrypt the vehicle_type_id from the request parameters
            const vehicleTypeId = this.commonHelpers.decrypt(reqQuery.vehicle_type_id);

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define query conditions
            const where = {
                driver_id: userData.user_id,
                vehicle_type_id: vehicleTypeId
            };

            // Fetch price setting list based on the query conditions
            const priceSettingList = await this.profileModel.fetchObjWithSelectedFields(where, ['price_type', 'price_value'], this.tableConstants.C2C_DRIVER_PRICE_SETTING);

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { priceSettingList: priceSettingList })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
    Function to save driver schedule data
    @requestData userData data
  */
    async saveSchedule(requestData, userData) {
        try {

            const currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                userId = userData.user_id;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }
            // Check if availability_json is a valid JSON
            let isJson = await this.commonHelpers.isValidJson(
                requestData.availability_json
            );

            // Return response if schedule_items is not in a valid JSON format
            if (!isJson) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "SCHEDULE_DATA_NOT_JSON_FORMAT")
            }

            //parse the availability json data
            const jsonData = JSON.parse(requestData.availability_json);

            //Check slot according to per days 
            for (const day of jsonData) {
                // Check if the day has more than two time slots
                if (day.time_slots.length > this.commonConstants.DRIVER_AVAILABILITY.ALLOW_ENTRIES) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "SAME_DAY_TWO_ENTRY_AVAILABLE");
                }

                // Check start time and end time valid or not
                if (day.time_slots.length > 0) {
                    for (const time of day.time_slots) {
                        if (time.start_time > time.end_time) {
                            return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "START_TIME_NOT_GREATER_THAN_END_TIME");
                        }
                    }
                }
            }

            // Prepare query
            const where = { driver_id: userId };

            // Get exitsting data of driver schedule 
            const checkExistingSchedule = await this.profileModel.fetchObjWithSelectedFields(where, ['id', 'days', 'time_slots'], this.tableConstants.C2C_DRIVER_AVAILABILITY);

            //Update schedule data
            if (checkExistingSchedule.length > 0) {

                for (const dayObject of jsonData) {
                    const timeSlots = dayObject.time_slots;

                    for (let i = 0; i < timeSlots.length - 1; i++) {
                        const currentSlot = timeSlots[i];
                        const nextSlot = timeSlots[i + 1];

                        // Check if next slot's start time is greater than current slot's end time (for same day)
                        if (nextSlot.start_time < currentSlot.end_time) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USE_ANOTHER_START_TIME_FOR_SAME_DAYE");
                        }

                        // Check if next slot's start time is greater than current slot's end time (for same day)
                        if (currentSlot.start_time > currentSlot.end_time) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USE_ANOTHER_START_TIME_FOR_SAME_DAYE");
                        }

                        if (nextSlot.start_time > nextSlot.end_time) {
                            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USE_ANOTHER_START_TIME_FOR_SAME_DAYE");
                        }
                    }
                }

                //Deleted existing record 
                await this.profileModel.deleteObj(where, this.tableConstants.C2C_DRIVER_AVAILABILITY);

            }

            const scheduleData = jsonData.map((item) => ({
                ...item,
                //add driver_id, created_at keys in driver availability object
                driver_id: userId,
                created_at: currentTime,
                time_slots: JSON.stringify(item.time_slots) // Convert each slot object to a string
            }));

            //Save driver availability data into db
            const saveScheduleData = await this.profileModel.batchinsertObjWithIds(scheduleData, this.tableConstants.C2C_DRIVER_AVAILABILITY);

            if (saveScheduleData) {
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

    /*
    Function to fetch order
    @requestData request company id
    @reqQuery request page_no
    */
    async getScheduleList(userData) {
        try {
            const driverId = userData.user_id;

            // Check user type
            if (userData.user_role !== this.commonConstants.USER_TYPE.DRIVER) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION")
            }

            // Define conditions for fetching schedule data
            const where = { driver_id: driverId },
                selectColumn = [
                    "days",
                    "time_slots",
                    "is_available"
                ];

            // Fetch schedule details from the database
            const scheduleList = await this.profileModel.fetchObjWithSelectedFields(where, selectColumn, this.tableConstants.C2C_DRIVER_AVAILABILITY);

            const scheduleDataList = scheduleList.map((item) => ({
                ...item,
                //add driver_id, created_at keys in driver price setting object
                time_slots: JSON.parse(item.time_slots)
            }));

            // return success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { scheduleList: scheduleDataList })

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
    Function to save contact support data
    @requestData userData data
    */
    async saveContactSupportData(req) {
        try {

            const description = req.body.description,
                support_category_id = await this.commonHelpers.decrypt(req.body.support_category_id),
                userId = req.user.user_id,
                user_role = req.user.user_role,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear(),
                fetchCategory = await this.profileModel.fetchObjWithSingleRecord({ 'id': support_category_id, 'is_active': this.commonConstants.STATUS.ACTIVE }, ['name'], this.tableConstants.C2C_SUPPORT_CATEGORIES);

            if (!fetchCategory) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CATEGORY_ID_NOT_FOUND");
            }

            const objectData = {
                'user_id': userId,
                'title': fetchCategory.name,
                'support_category_id': support_category_id,
                'description': description,
                'user_role': user_role,
                "created_at": currentTime
            }

            if (user_role != this.commonConstants.USER_TYPE.DRIVER) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "CUSTOMER_DOES_NOT_PERMISSION");
            }

            const resultData = await this.profileModel.createObj(objectData, this.tableConstants.C2C_SUPPORTS);

            if (resultData) {

                //Get admin details
                const adminData = await this.profileModel.fetchAll(this.tableConstants.C2C_ADMIN)
                //Get user name
                const userData = await this.profileModel.fetchObjWithSingleRecord({ 'id': userId }, ['first_name', 'last_name'], this.tableConstants.C2C_USERS);

                /** Code for email  */
                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // Sender address 
                    to: adminData[0].email, // Receiver email
                    subject: 'Customer - support ' + process.env.APP_NAME,
                    template: 'supportContact', // The name of the template file i.e supportContact.handlebars
                    context: {
                        adminName: adminData[0].fullname,
                        userName: `${userData.first_name} ${userData.last_name}`,
                        appName: process.env.APP_NAME,
                        logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                        title: objectData.title,
                        description: description,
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

                let adminDetail = await this.profileModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

                var notificationData = {
                    "sender_id": userId,
                    "receiver_id": adminDetail.id,
                    "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                    "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                    "type": this.commonConstants.NOTIFICATION_TYPE.OTHER,
                    "type_id": null,
                    "title": "New Support",
                    "action": "new_support",
                    "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_NEW_SUPPORT")}`,
                }
                await this.commonHelpers.setNotification(notificationData);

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

    async getVehicleDetail(req) {
        try {
            const vehicle_id = await this.commonHelpers.decrypt(req.query.vehicle_id),
                fetchVehicle = await this.profileModel.fetchFirstObj({ 'id': vehicle_id, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED, 'is_active': this.commonConstants.STATUS.ACTIVE }, this.tableConstants.C2C_USER_VEHICLES);

            if (!fetchVehicle) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_VEHICLE_ID")
            }
            const where = {
                "uv.id": vehicle_id,
            };
            const getVehicleDetail = await this.profileModel.getVehicleList(where, '', '', 1);

            getVehicleDetail.id = await this.commonHelpers.encrypt(getVehicleDetail.id);
            getVehicleDetail.vehicle_type_id = await this.commonHelpers.encrypt(getVehicleDetail.vehicle_type_id);
            getVehicleDetail.colour_id = await this.commonHelpers.encrypt(getVehicleDetail.colour_id);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', getVehicleDetail)

        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    async fetchBankInfo(req) {
        try {
            let userId = req.user.user_id,
                bankInfo = await this.profileModel.fetchObjWithSingleRecord({ user_id: userId }, ["bank_name", "bank_account_no", "sort_code"], this.tableConstants.C2C_USER_BANK_DETAILS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', bankInfo)

        } catch (error) {
            this.logger(error);
        }
    }

    async updateBankInfo(req) {
        try {
            let userId = req.user.user_id,
                updateObj = {
                    bank_name: req.body.bank_name,
                    bank_account_no: req.body.bank_account_no,
                    sort_code: req.body.sort_code,
                    updated_at: await this.DateTimeUtil.getCurrentTimeObjForDB()
                };

            await this.profileModel.updateObj(updateObj, { 'user_id': userId }, this.tableConstants.C2C_USER_BANK_DETAILS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

        } catch (error) {
            await this.logger(error);
        }
    }

    async updateDriverServiceStatus(req) {

        let userId = req.user.user_id,
            status_type = req.query.status_type;
        if (status_type != this.commonConstants.SERVICE_TYPE.NO_HELP_REQUIRED && status_type != this.commonConstants.SERVICE_TYPE.PACKING && status_type != this.commonConstants.SERVICE_TYPE.DRIVER_HELPER && status_type != this.commonConstants.SERVICE_TYPE.DRIVER_ASSISTANCE && status_type != this.commonConstants.SERVICE_TYPE.DRIVER_2_HELPER) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "INVALID_DRIVER_SERVICE")
        }

        var statusData = await this.profileModel.fetchFirstObj({ 'driver_id': userId, 'service_type': status_type }, this.tableConstants.C2C_DRIVER_SERVICES);

        if (!statusData) {
            await this.profileModel.createObj({ 'driver_id': userId, 'service_type': status_type, 'service_enable': 0, 'created_at': await this.DateTimeUtil.getCurrentTimeObjForDB() }, this.tableConstants.C2C_DRIVER_SERVICES);

            statusData = await this.profileModel.fetchFirstObj({ 'driver_id': userId, 'service_type': status_type }, this.tableConstants.C2C_DRIVER_SERVICES);
        }

        await this.profileModel.updateObj({ 'service_enable': statusData.service_enable == 1 ? 0 : 1, updated_at: await this.DateTimeUtil.getCurrentTimeObjForDB() }, { 'driver_id': userId, 'service_type': status_type }, this.tableConstants.C2C_DRIVER_SERVICES);

        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

    }

}

module.exports = profileService; // export module 