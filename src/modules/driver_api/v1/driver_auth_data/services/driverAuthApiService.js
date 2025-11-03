import Path from "path";
import { StatusCodes } from "http-status-codes";
import i18n from "~/config/i18n.config";
import JwtAuthSecurity from "~/libraries/JwtAuthSecurity";
import Jwt from "jsonwebtoken";

import {
    LocaleService
} from "~/utils/localeService";

const JwtAuthSecurityObj = new JwtAuthSecurity()


var localeService = new LocaleService(i18n);

//masterData service
class authApiService {
    constructor({ BaseModel, logger, DateTimeUtil, passwordHash, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, tableConstants,Twilio }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.passwordHash = passwordHash;
        this.Email = Email;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.Twilio = Twilio;

    }

    /*
    signup 
    @req request 
   */
    async driverSignup(req) {

        try {

            var fetchExistingUser = ""
            /** Get data from request body */
            var first_name = req.body.first_name,
                last_name = req.body.last_name,
                email = req.body.email,
                user_type = req.body.user_type,
                password = req.body.password,
                company_name = req.body.company_name,
                dial_code = req.body.dial_code,
                phone_country_code = req.body.phone_country_code,
                phone_num = req.body.phone_num,
                location = req.body.location,
                latitude = req.body.latitude,
                longitude = req.body.longitude,
                signup_type = req.body.signup_type,
                social_id = req.body.social_id,
                social_type = req.body.social_type,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
                /** Vehicle data */
                licence_plate_number = req.body.licence_plate_number,
                vehicle_type_id = await this.commonHelpers.decrypt(req.body.vehicle_type_id),
                vehicle_colour_id = req.body.vehicle_colour_id ? await this.commonHelpers.decrypt(req.body.vehicle_colour_id) : null,              
                vehicle_year = req.body.vehicle_year || null,
                vehicle_description = req.body.vehicle_description,
                vehicle_infos_json = req.body.vehicle_infos_json,
                bank_name = req.body.bank_name,
                bank_account_no = req.body.bank_account_no,
                sort_code = req.body.sort_code;

            const currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();
            /** ============================== Vehicle image error start =========================== **/

            if (req.files == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_IMAGE_REQUIRED')

            }

            const vehicle_image = req.files.vehicle_image;

            if (req.files.vehicle_image == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_IMAGE_REQUIRED')
            }

            /**  Checking image size */
            if (Math.round(vehicle_image.size) >= this.commonConstants.VEHICLE.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_PICTURE_SIZE_LIMIT')

            }
            /** Checking extension for vehicle image */

            const extensionName = Path.extname(vehicle_image.name).toLowerCase(),
                allowedExtention = this.commonConstants.VEHICLE.ALLOW_EXTENSIONS;

            if (!allowedExtention.includes(extensionName)) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_INVALID_EXTENTION')

            }
            /** ========================================= End ============================================
                ======================== Driving lincence validation code start =========================== */

            if (req.files.driving_lincence == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVING_LINCENCE_REQUIRED')
            }

            const driving_lincence = req.files.driving_lincence;

            /** Checking image size */
            if (Math.round(driving_lincence.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVING_LICENCE_SIZE_LIMIT')

            }

            /**  Checking extension for driving lincence  */
            const dlExtensionName = Path.extname(driving_lincence.name).toLowerCase(),
                allowedDLExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

            if (!allowedDLExtention.includes(dlExtensionName)) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVING_LICENCE_INVALID_EXTENTION')
            }

            /** ================================= End =======================================================
                ========================== GT insurance validation code start =============================== */

            if (req.files.gt_insurance == undefined) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'GOODS_IN_TRANSIT_INSURANCE_REQUIRED')

            }
            const gt_insurance = req.files.gt_insurance;

            /** Checking image size */
            if (Math.round(gt_insurance.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'GOODS_IN_TRANSIT_INSURANCE_SIZE_LIMI')


            }

            /** Checking extension */
            const gtExtensionName = Path.extname(gt_insurance.name).toLowerCase(),
                allowedGTExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

            if (!allowedGTExtention.includes(gtExtensionName)) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'GOODS_IN_TRANSIT_INSURANCE_INVALID_EXTENTION')

            }

            /**  ==================================== End ============================================
                =============================== Hire reward validation =========================== */

            if (req.files.hr_insurance == undefined) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HIRE_REWARD_INSURANCE_REQUIRED')

            }

            const hr_insurance = req.files.hr_insurance;

            /** Checking image size */
            if (Math.round(hr_insurance.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HIRE_REWARD_INSURANCE_SIZE_LIMI')


            }

            /** Check extension */
            const hrExtensionName = Path.extname(hr_insurance.name).toLowerCase(),
                allowedHRExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

            if (!allowedHRExtention.includes(hrExtensionName)) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HIRE_REWARD_INSURANCE_INVALID_EXTENTION')

            }

            /**  ================================== End  =========================================
                ============================== Public liability  validation ======================= */

            if (req.files.pl_insurance == undefined) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PUBLIC_LIABILITY_INSURANCE_REQUIRED')

            }
            /** Check size */
            const pl_insurance = req.files.pl_insurance;

            /** Checking image size */
            if (Math.round(pl_insurance.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PUBLIC_LIABILITY_INSURANCE_SIZE_LIMI')


            }

            /** Checking extension */
            const plExtensionName = Path.extname(pl_insurance.name).toLowerCase(),
                allowedPLExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

            if (!allowedPLExtention.includes(plExtensionName)) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PUBLIC_LIABILITY_INSURANCE_INVALID_EXTENTION')

            }

            /** Social signup validation for social id */
            if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

                fetchExistingUser = await this.baseModel.fetchFirstObj({ "social_id": social_id, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);


                /** Check social id exists or not */
                if (fetchExistingUser && fetchExistingUser.social_id == social_id) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOCIAL_ID_EXIST')

                }
            }

            /** If email not empty then check email */

            if (email) {

                var fetchExistingUserByEmail = await this.baseModel.fetchFirstObj({ "email": email, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                if (fetchExistingUserByEmail && fetchExistingUserByEmail.email == email && fetchExistingUserByEmail.signup_type == signup_type && fetchExistingUserByEmail.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USERS_ALREADY_ASSOSIATED_WITH_CUSTOMER')

                }


                else if (fetchExistingUserByEmail && fetchExistingUserByEmail.email == email && fetchExistingUserByEmail.signup_type == signup_type && fetchExistingUserByEmail.user_role == this.commonConstants.USER_TYPE.DRIVER) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST')

                }




                else if (fetchExistingUserByEmail && fetchExistingUserByEmail.email == email && fetchExistingUserByEmail.signup_type == this.commonConstants.SIGNUP_TYPE.SOCIAL) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_LINKED_WITH_SOCIAL')

                }

                else if (fetchExistingUserByEmail && fetchExistingUserByEmail.email == email && fetchExistingUserByEmail.signup_type == this.commonConstants.SIGNUP_TYPE.NORMAL) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_LINKED_WITH_NORMAL')

                }


            }


            /** If phone _number not empty then check phone number */
            if (phone_num && dial_code) {
                var fetchExistingUserByPhoneNum = await this.baseModel.fetchFirstObj({ "dial_code": dial_code, "phone_number": phone_num, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                if (fetchExistingUserByPhoneNum && (fetchExistingUserByPhoneNum.phone_number == phone_num && fetchExistingUserByPhoneNum.dial_code == dial_code)) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PHONE_NUMBER_EXIST')

                }
            }
            /** Password crypt  */
            let cryptPassword = await this.passwordHash.cryptPassword(password)

            /** Vehicle check id */
            var vehicleCheck = await this.baseModel.fetchFirstObj({ 'id': vehicle_type_id, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_VEHICLE_INFOS);

            if (vehicleCheck == undefined) { /** If vehice id not found then return error */

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')


            }
            /** Check color id exist or not */
            var vehColourIdCheck = await this.baseModel.fetchFirstObj({ 'id': vehicle_colour_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.COLOURS }, this.tableConstants.C2C_MASTER_DATA);


            // if (vehColourIdCheck == undefined) { /** If vehice color id not found then return error */
            //     return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_COLOUR_ID')

            // }

            /** Data for insert  */
            var insertData = {
                'first_name': first_name,
                'last_name': last_name,
                'email': email,
                'dial_code': dial_code,
                'phone_number': phone_num,
                'country_code': phone_country_code,
                "location": location,
                "latitude": latitude,
                "longitude": longitude,
                "radius": this.commonConstants.DEFAULT_RADIUS_FOR_DRIVER,
                "unique_id": await this.commonHelpers.generateRandomNumericStringFromTime(8, first_name.substring(0, 1).toUpperCase()) + last_name.substring(0, 1).toUpperCase(),
                'company_name': company_name,
                'signup_type': signup_type,
                'user_role': 'driver',
                'created_at': currentTime,
            };


            /** Check signup type if social then set social data  */
            if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

                insertData.social_id = social_id;
                insertData.social_type = social_type;


            } else {

                insertData.password = cryptPassword; /** password for normal signup */

            }
            var userId = await this.baseModel.createObj(insertData, this.tableConstants.C2C_USERS);


            if (userId) {

                /** Upload vehicle image **/
                const uploadedVehImage = await this.FileUpload.uploadToS3(req.files.vehicle_image, this.commonConstants.VEHICLE.FILE_UPLOAD_PATH);

                /** If vehicle image not uploded then return error **/

                if (uploadedVehImage == undefined) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');

                }

                /** Data for insert  **/
                var vehicleDataInsert = {
                    'user_id': userId[0],
                    'vehicle_type_id': vehicle_type_id,
                    'licence_plate_number': licence_plate_number,
                    'colour_id': vehicle_colour_id,
                    'year': vehicle_year,
                    'vehicle_image': uploadedVehImage,
                    'vehicle_infos_json': vehicle_infos_json,
                    'vehicle_description': vehicle_description,
                    'created_at': currentTime,

                };

                var vehicleData = await this.baseModel.createObj(vehicleDataInsert, this.tableConstants.C2C_USER_VEHICLES);

                //================================================================================

                if (vehicleData) { /** If vehicle data inserted then upload driving_lincence */
                    const uploadedDlImage = await this.FileUpload.uploadToS3(req.files.driving_lincence, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);

                    /** If driving lincence not uploded  then return error*/
                    if (uploadedDlImage == undefined) {

                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_DRIVING_LICENCE');

                    }

                    var drivingLincenceDataInsert = {
                        'user_id': userId[0],
                        'ducument': uploadedDlImage,
                        'expiry_date': req.body.dl_expire_date,
                        'document_type': this.commonConstants.DOCUMENTS_TYPE.DRIVING_LINCENCE,
                        'created_at': currentTime,

                    };

                    var drivingLincenceData = await this.baseModel.createObj(drivingLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);


                }

                if (drivingLincenceData) {
                    /**Upload gt_insurance **/
                    const uploadedGTImage = await this.FileUpload.uploadToS3(req.files.gt_insurance, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);
                    /** If goods in transit insurance not uploded then return error */
                    if (uploadedGTImage == undefined) {

                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_GOODS_IN_TRANSIT_INSURANCE');

                    }

                    var gTLincenceDataInsert = {
                        'user_id': userId[0],
                        'ducument': uploadedGTImage,
                        'expiry_date': req.body.gt_expire_date,
                        'document_type': this.commonConstants.DOCUMENTS_TYPE.GOODS_IN_TRANSIT_INSURANCE,
                        'created_at': currentTime,

                    };
                    var gTLincenceData = await this.baseModel.createObj(gTLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);
                }


                if (gTLincenceData) {
                    /**Upload hr_insurance **/
                    const uploadedHRImage = await this.FileUpload.uploadToS3(req.files.hr_insurance, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);

                    /** If hire & reward insurance not uploded then return error */
                    if (uploadedHRImage == undefined) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_HIRE_REWARD_INSURANCE');

                    }

                    var hRLincenceDataInsert = {
                        'user_id': userId[0],
                        'ducument': uploadedHRImage,
                        'expiry_date': req.body.hr_expire_date,
                        'document_type': this.commonConstants.DOCUMENTS_TYPE.HIRE_REWARD_INSURANCE,
                        'created_at': currentTime,

                    };


                    var hRLincenceData = await this.baseModel.createObj(hRLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);
                }


                if (hRLincenceData) {
                    /**Upload pl_insurance **/
                    const uploadeddPLImage = await this.FileUpload.uploadToS3(req.files.pl_insurance, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);
                    /** If public liability insurance not uploded then return error */
                    if (uploadeddPLImage == undefined) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_PUBLIC_LIABILITY_INSURANCE');

                    }

                    var pLLincenceDataInsert = {
                        'user_id': userId[0],
                        'ducument': uploadeddPLImage,
                        'expiry_date': req.body.pl_expire_date,
                        'document_type': this.commonConstants.DOCUMENTS_TYPE.PUBLIC_LIABILITY_INSURANCE,
                        'created_at': currentTime,

                    };
                    var gTLincencepLLincenceDataInsert = await this.baseModel.createObj(pLLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);
                }



                /**  Data for insert  */
                var deviceDataInsert = {

                    'user_id': userId[0],
                    'device_id': req.headers["device-id"],
                    'device_token': req.headers["device-token"],
                    'device_type': req.headers["device-type"],
                    'created_at': currentTime,

                };

                var userID = await this.baseModel.createObj(deviceDataInsert, this.tableConstants.C2C_USER_DEVICES);

                // /**  Bank detail for insert  */
                // var userBankDetails = {

                //     'user_id': userId[0],
                //     'bank_name': bank_name,
                //     'bank_account_no': bank_account_no,
                //     'sort_code': sort_code,
                //     'created_at': currentTime,

                // };

                // await this.baseModel.createObj(userBankDetails, this.tableConstants.C2C_USER_BANK_DETAILS);

            }

            var userData = await this.baseModel.fetchJoinObj({ 'c2c_users.id': userId[0], "c2c_users.is_deleted": this.commonConstants.STATUS.NOT_DELETED }, 'user_id', this.tableConstants.C2C_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);
            var response = await this.commonHelpers.getLoginResponse(userData);

            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // sender address 
                to: userData.email, // receiver email
                subject: `Welcome to ${process.env.APP_NAME}`,
                template: 'welcomeEmailDriver', // the name of the template file i.e welcomeEmailDriver.handlebars
                context: {
                    fullname: `${userData.first_name} ${userData.last_name}`,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    app_name: process.env.APP_NAME,
                    currentYear: currentYear,
                    nextYear: nextYear
                }
            };

            this.Email.sendEmail(mailOptions).then(async (emailReturn) => {
                if (emailReturn.emailReturn == true) {

                }

            })

            let adminDetail = await this.baseModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

            var notificationData = {
                "sender_id": userId[0],
                "receiver_id": adminDetail.id,
                "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.DRIVER,
                "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
                "type": this.commonConstants.NOTIFICATION_TYPE.USER,
                "type_id": userId[0],
                "title": "New driver",
                "action": "new_driver",
                "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_NEW_DRIVER_SIGNUP")}`,
            }
            await this.commonHelpers.setNotification(notificationData);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response)
        }


        catch (error) {
            this.logger.error(error);
            return error;

        }
    }


    /**
     * Driver login
     * @param {*} req 
     */

    async driverLogin(req) {

        try {
            /** Fetch the combination of email */

            var userData = "";
            var signup_type = req.body.signup_type;

            /** Check signup type */
            if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

                /**  Check user data */
                userData = await this.baseModel.fetchFirstObj({ 'social_id': req.body.social_id, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                /** If data not found then return error social user not found */

                if (!userData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOCIAL_USER_NOT_FOUND')

                }



            } else { /** Normal login */

                userData = await this.baseModel.fetchFirstObj({ 'email': req.body.email, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                if (!userData) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')

                } else {

                    if (userData.signup_type == this.commonConstants.SIGNUP_TYPE.SOCIAL) {
                        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_LINKED_WITH_SOCIAL')
                    }

                }





                /**  Match hash password and request body password */
                const isMatch = this.passwordHash.compareSync(req.body.password, userData.password);

                if (!isMatch) {
                    /** Return response is password not match */
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS')

                }
            }

            /** Check user type   */

            if (userData.user_role != this.commonConstants.USER_TYPE.DRIVER) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USERS_ALREADY_ASSOSIATED_WITH_CUSTOMER')

            }


            /** Return response if user account inactive  */
            if (userData.is_active !== this.commonConstants.STATUS.YES) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INACTIVE_USER')

            }

            /** Return response if user account deleted */
            if (userData.is_deleted === this.commonConstants.STATUS.DELETED) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_DELETED')

            }

            /** Return response if user account block */
            if (userData.is_block === this.commonConstants.STATUS.YES) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_ACCOUNT_BLOCKED')

            }


            let saveUserData = {
                'last_login': this.DateTimeUtil.getCurrentTimeObjForDB()
            }


            let userQuery = {
                'id': userData.id
            };


            /**  Update device id and token in login user detail */
            await this.baseModel.updateObj(saveUserData, userQuery, this.tableConstants.C2C_USERS);

            let updateHeaderData = {
                'device_token': '',
                'device_id': ''
            },
                whereQuery = {
                    'device_id': req.headers["device-id"]
                },
                andWhereQuery = {
                    'user_role': userData.user_role
                },
                orWhereQuery = {
                    'device_token': req.headers["device-token"]
                };

            let userDeviceQuery = {
                'user_id': userData.id
            };


            // update device id and token if already used
            const updateResult = await this.baseModel.updateSession(updateHeaderData, whereQuery, this.tableConstants.C2C_USER_DEVICES, andWhereQuery);

            let saveData = {
                'device_token': req.headers["device-token"],
                'device_id': req.headers["device-id"],
                'device_type': req.headers["device-type"],
                "updated_at": this.DateTimeUtil.getCurrentTimeObjForDB(),

            }

            /**  Update device id and token in login user detail */
            const abc = await this.baseModel.updateObj(saveData, userDeviceQuery, this.tableConstants.C2C_USER_DEVICES);

            /** Get user details */
            var userDetails = await this.baseModel.fetchJoinObj({ 'c2c_users.id': userData.id }, 'user_id', this.tableConstants.C2C_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);

            /** Call helper function to get prepare login response */
            const responseData = await this.commonHelpers.getLoginResponse(userDetails);

            /* Return login success response */
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData)


        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }



    /**
     * App forgot password
     * @param {*} req 
     */


    async driverForgotPassword(req) {

        try {
            const email = req.body.email,
                code = await this.commonHelpers.getOtp(),
                checkEmail = await this.baseModel.fetchFirstObj({ 'email': email, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED, 'is_block': this.commonConstants.STATUS.UNBLOCK, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_USERS),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            /** Check if email not exist */

            if (!checkEmail) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')

            } else {
                if (checkEmail && checkEmail.signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_LINKED_WITH_SOCIAL')

                }

            }
            /** Code for email  */
            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: email, // Receiver email
                subject: 'Reset Password - ' + process.env.APP_NAME,
                template: 'forgotpassword', // The name of the template file i.e forgotpassword.handlebars
                context: {
                    code: code,
                    email: email,
                    admin_base_url: process.env.ASSETS_URL_BASE + '/',
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    app_name: process.env.APP_NAME
                }
            };

            /** Send email code  */
            return this.Email.sendEmail(mailOptions).then(async (emailReturn) => {

                if (emailReturn.status) {

                    await this.baseModel.updateObj({ 'pass_code': code }, { 'email': email }, this.tableConstants.C2C_USERS);

                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', code)

                } else {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL', code)

                }
            })
        } catch (error) {
            this.logger.error(error);
            return error;
        }

    }


    /**
     * Update password
     * @param {*} req 
     */


    async driverUpdatePassword(req) {
        try {

            const email = req.body.email,
                password = req.body.password,
                cnf_password = req.body.cnf_password,
                code = req.body.code,
                oldVerificationCode = await this.baseModel.fetchObjWithSingleRecord({ "email": email, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED, 'is_block': this.commonConstants.STATUS.UNBLOCK, 'is_active': this.commonConstants.STATUS.YES }, ["pass_code"], this.tableConstants.C2C_USERS),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            /** If code is already used */
            if (oldVerificationCode.pass_code == null) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CODE_ALREADY_USED')


            }

            /** Check forgot pass code match or not */
            if (oldVerificationCode.pass_code != code) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CODE_DOESNT_MATCHED')


            }

            /** Encrypt password */
            const hashPassword = await this.passwordHash.cryptPassword(password),

                /** Prepare data to be updated */
                updateData = {
                    "password": hashPassword,
                    "updated_at": currentTime,
                    "pass_code": null
                };

            /** Update new password */
            await this.baseModel.updateObj(updateData, { "email": email }, this.tableConstants.C2C_USERS);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')


        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /**
         * Checking valid email & phone number while sign up new driver
         * @param {*} req 
         * @returns 
         */
    async validPhoneNumberAndEmail(req) {
        try {

            let check_type = req.body.check_type,
                email = req.body.email,
                dial_code = req.body.dial_code,
                phone_number = req.body.phone_number;

            if (check_type == "email" && email) {

                var fetchExistingUserByEmail = await this.baseModel.fetchFirstObj({ "email": email, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                if (fetchExistingUserByEmail) {

                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST');
                }
                else {
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
                }

            } else if (check_type == "phone_number" && phone_number && dial_code) {
                var fetchExistingUserByPhoneNum = await this.baseModel.fetchFirstObj({ "dial_code": dial_code, "phone_number": phone_number, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                if (fetchExistingUserByPhoneNum) {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PHONE_NUMBER_EXIST');
                } else {
                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
                }
            }

        } catch (error) {
            return error;
        }
    }

  async verifyOtp(req, res, next) {
    console.log("inside verifyOtp fn", req.body);
    try {
        const { dial_code: dialCode, phone_number: phoneNumber, tokenData, otp } = req.body;

        const decodedToken = await JwtAuthSecurityObj.verifyJwtToken(tokenData);

        if (!decodedToken) {
            return await this.commonHelpers.prepareResponse(
                StatusCodes.UNAUTHORIZED,
                'INVALID_OR_EXPIRED_TOKEN'
            );
        }

        const decryptedOtp = await this.commonHelpers.decrypt(decodedToken.otp);

        if (decryptedOtp !== otp) {
            return await this.commonHelpers.prepareResponse(
                StatusCodes.BAD_REQUEST,
                'INVALID_OTP'
            );
        }

        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');

    } catch (error) {
        this.logger.error(error);
        return await this.commonHelpers.prepareResponse(
            StatusCodes.INTERNAL_SERVER_ERROR,
            'SERVER_ERROR',
            error.message
        );
    }
}


    async sendOtp(req, res, next) {
        try {
            const dialCode = req.body.dial_code,
                phoneNumber = req.body.phone_number;

            // Call Twilio service

            const otp = await this.commonHelpers.getOtp();

            const existingRecord = await this.baseModel.fetchFirstObj(
            { dial_code: dialCode, phone_number: phoneNumber },
            this.tableConstants.C2C_OTP_COUNTER
        );

        if (existingRecord) {
            if (existingRecord.count >= process.env.MAX_OTP_ATTEMPTS) {
                return await this.commonHelpers.prepareResponse(
                    StatusCodes.OK,
                    'MAX_CALL_OTP_LIMIT'
                );
            }
            
        } 
      

            const result = await this.Twilio.sendTextMessage({body: `Your phone number verification code is ${otp}`, dial_code: dialCode, phone_number: phoneNumber})
            console.log(result,"Checking result from Twilio");

            if (!result.status) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'NOT_VERIFY');
            }

            if (existingRecord) {
             await this.baseModel.updateObj(
                { count: existingRecord.count + 1 },
                { dial_code: dialCode, phone_number: phoneNumber },
                this.tableConstants.C2C_OTP_COUNTER
            );
            
        } else {
            await this.baseModel.createObj(
                { dial_code: dialCode, phone_number: phoneNumber, count: 1 },
                this.tableConstants.C2C_OTP_COUNTER
            );
        }


            let tokenData = {
                dial_code: dialCode,
                phone_number: phoneNumber,
                otp: await this.commonHelpers.encrypt(otp),
            };
            let otp_expiry_time= '5m';

            let jwtToken = await JwtAuthSecurityObj.generateJwtToken(tokenData, otp_expiry_time);
            console.log(jwtToken,"jwtToken");

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { tokenData: jwtToken});

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}



module.exports = authApiService; // Export module 