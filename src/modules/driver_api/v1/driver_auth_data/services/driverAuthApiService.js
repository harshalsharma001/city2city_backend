import Path from "path";
import { StatusCodes } from "http-status-codes";

//masterData service
class authApiService {
    constructor({ BaseModel,logger,DateTimeUtil, passwordHash, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, tableConstants }) {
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

    }

    /*
    signup 
    @req request 
   */
    async driverSignup(req) {

        var fetchExistingUser = ""
        // get data from request body
        var first_name = req.body.first_name,
            last_name = req.body.last_name,
            email = req.body.email,
            user_type = req.body.user_type,
            password = req.body.password,
            dial_code = req.body.dial_code,
            phone_country_code = req.body.phone_country_code,
            phone_num = req.body.phone_num,
            signup_type = req.body.signup_type,
            social_id = req.body.social_id,
            social_type = req.body.social_type,
            currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),

            // vehicle data 
            licence_plate_number = req.body.licence_plate_number,
            vehicle_type_id = await this.commonHelpers.decrypt(req.body.vehicle_type_id),
            vehicle_colour_id = await this.commonHelpers.decrypt(req.body.vehicle_colour_id),
            vehicle_year = req.body.vehicle_year,
            vehicle_description = req.body.vehicle_description;

        /** ============================== Vehicle image error start ===========================
            **validation error for image :--*
        **/
       
        if (req.files == undefined) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_IMAGE_REQUIRED')

        }

        const vehicle_image = req.files.vehicle_image;

        /**  Checking image size **/
        if (Math.round(vehicle_image.size) >= this.commonConstants.VEHICLE.MAX_ALLOW_SIZE) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_PICTURE_SIZE_LIMIT')

        }

        /** Checking extension for vehicle image **/

        const extensionName = Path.extname(vehicle_image.name).toLowerCase(),
            allowedExtention = this.commonConstants.VEHICLE.ALLOW_EXTENSIONS;

        if (!allowedExtention.includes(extensionName)) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'VEHICLE_INVALID_EXTENTION')

        }
        /** ===============================  Vehicle image error end ================================ 
            ======================== driving lincence error end ====================================
        **/

        if (req.files.driving_lincence == undefined) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVING_LINCENCE_REQUIRED')
        }

        /**check size of lincence image **/

        const driving_lincence = req.files.driving_lincence;

        /** Checking image size **/
        if (Math.round(driving_lincence.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVING_LICENCE_SIZE_LIMIT')

        }

        /**  Checking extension for driving lincence  */
        const dlExtensionName = Path.extname(driving_lincence.name).toLowerCase(),
            allowedDLExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

        if (!allowedDLExtention.includes(dlExtensionName)) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'DRIVING_LICENCE_INVALID_EXTENTION')
        }



        /** ========================== end ================================================
            ========================== gt insurance =======================================
            valodation get insurance
        **/

        if (req.files.gt_insurance == undefined) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'GOODS_IN_TRANSIT_INSURANCE_REQUIRED')

        }

        // check size image 
        const gt_insurance = req.files.gt_insurance;

        // Checking image size
        if (Math.round(gt_insurance.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'GOODS_IN_TRANSIT_INSURANCE_SIZE_LIMI')


        }
        // Checking extension  
        const gtExtensionName = Path.extname(gt_insurance.name).toLowerCase(),
            allowedGTExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

        if (!allowedGTExtention.includes(gtExtensionName)) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'GOODS_IN_TRANSIT_INSURANCE_INVALID_EXTENTION')

        }

        //================================== hire reward ========================================
        // valodation fot get hire & reward insurance
        if (req.files.hr_insurance == undefined) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HIRE_REWARD_INSURANCE_REQUIRED')

        }

        // check size 
        const hr_insurance = req.files.hr_insurance;

        // Checking image size
        if (Math.round(hr_insurance.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HIRE_REWARD_INSURANCE_SIZE_LIMI')


        }

        //check extension 
        const hrExtensionName = Path.extname(hr_insurance.name).toLowerCase(),
            allowedHRExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

        if (!allowedHRExtention.includes(hrExtensionName)) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'HIRE_REWARD_INSURANCE_INVALID_EXTENTION')

        }




        // valodation fot get public liability insurance
        if (req.files.pl_insurance == undefined) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PUBLIC_LIABILITY_INSURANCE_REQUIRED')

        }


        // check size 
        const pl_insurance = req.files.pl_insurance;

        // Checking image size
        if (Math.round(pl_insurance.size) >= this.commonConstants.DOCUMENTS.MAX_ALLOW_SIZE) {
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PUBLIC_LIABILITY_INSURANCE_SIZE_LIMI')


        }

        // Checking extension 
        const plExtensionName = Path.extname(pl_insurance.name).toLowerCase(),
            allowedPLExtention = this.commonConstants.DOCUMENTS.ALLOW_EXTENSIONS;

        if (!allowedPLExtention.includes(plExtensionName)) {

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PUBLIC_LIABILITY_INSURANCE_INVALID_EXTENTION')

        }


        // social signup validation for social id 
        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            fetchExistingUser = await this.baseModel.fetchFirstObj({ "social_id": social_id }, this.tableConstants.C2C_USERS);


            //check social id exists or not
            if (fetchExistingUser && fetchExistingUser.social_id == social_id) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'SOCIAL_ID_EXIST')

            }


        }

        // if email not empty then check email 
        if (email) {
            var fetchExistingUserByEmail = await this.baseModel.fetchFirstObj({ "email": email }, this.tableConstants.C2C_USERS);

            if (fetchExistingUserByEmail && fetchExistingUserByEmail.email == email) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST')

            }
        }


        // if phone _number not empty then check phone number 
        if (phone_num && dial_code) {
            var fetchExistingUserByPhoneNum = await this.baseModel.fetchFirstObj({ "dial_code": dial_code, "phone_number": phone_num }, this.tableConstants.C2C_USERS);

            if (fetchExistingUserByPhoneNum && (fetchExistingUserByPhoneNum.phone_number == phone_num && fetchExistingUserByPhoneNum.dial_code == dial_code)) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PHONE_NUMBER_EXIST')

            }
        }

        // password crypt 
        let cryptPassword = await this.passwordHash.cryptPassword(password)

        // vehicle check id 
        var vehicleCheck = await this.baseModel.fetchFirstObj({ 'id': vehicle_type_id, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_VEHICLE_INFOS);


        if (vehicleCheck == undefined) { // if vehice id not found then return error 

            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_VEHICLE_ID')

            
        }

        // check color id exist or not 
        var vehColourIdCheck = await this.baseModel.fetchFirstObj({ 'id': vehicle_colour_id, 'is_active': this.commonConstants.STATUS.YES, 'data_ref_key': this.commonConstants.MASTER_DATA_TYPE.COLOURS }, this.tableConstants.C2C_MASTER_DATA);


        if (vehColourIdCheck == undefined) { // if vehice color id not found then return error 
            return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_COLOUR_ID')

        }

        // data for insert  
        var insertData = {
            'first_name': first_name,
            'last_name': last_name,
            'email': email,
            'dial_code': dial_code,
            'phone_number': phone_num,
            'country_code': phone_country_code,
            'signup_type': signup_type,
            'user_role': 'driver',
            'created_at': currentTime,
        };


        // check signup type if social then set social data  
        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            insertData.social_id = social_id;
            insertData.social_type = social_type;


        } else {

            insertData.password = cryptPassword; // password for normal signup 

        }



        // return false;
        var userId = await this.baseModel.createObj(insertData, this.tableConstants.C2C_USERS);


        if (userId) {

            /** upload vehicle image **/

              const uploadedVehImage = await this.FileUpload.uploadToS3(req.files.vehicle_image, this.commonConstants.VEHICLE.FILE_UPLOAD_PATH);

            // data for insert  
            var vehicleDataInsert = {
                'user_id': userId[0],
                'vehicle_type_id': vehicle_type_id,
                'licence_plate_number': licence_plate_number,
                'colour_id': vehicle_colour_id,
                'year': vehicle_year,
                'vehicle_image': uploadedVehImage,
                'vehicle_description': vehicle_description,
                'created_at': currentTime,

            };


            var vehicleData = await this.baseModel.createObj(vehicleDataInsert, this.tableConstants.C2C_USER_VEHICLES);

            //================================================================================

            if (vehicleData) { // if vehicle data inserted then 

                // upload driving_lincence
                const uploadedDlImage = await this.FileUpload.uploadToS3(req.files.driving_lincence, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);


                var drivingLincenceDataInsert = {
                    'user_id': userId[0],
                    'ducument': uploadedDlImage,
                    'document_type': this.commonConstants.DOCUMENTS_TYPE.DRIVING_LINCENCE,
                    'created_at': currentTime,

                };

                var drivingLincenceData = await this.baseModel.createObj(drivingLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);


            }

            if (drivingLincenceData) {
                /**upload gt_insurance **/

                const uploadedGTImage = await this.FileUpload.uploadToS3(req.files.gt_insurance, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);

                var gTLincenceDataInsert = {
                    'user_id': userId[0],
                    'ducument': uploadedGTImage,
                    'document_type': this.commonConstants.DOCUMENTS_TYPE.GOODS_IN_TRANSIT_INSURANCE,
                    'created_at': currentTime,

                };
                var gTLincenceData = await this.baseModel.createObj(gTLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);
            }
            

            if (gTLincenceData) {
                /**upload hr_insurance **/
                const uploadedHRImage = await this.FileUpload.uploadToS3(req.files.hr_insurance, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);


                var hRLincenceDataInsert = {
                    'user_id': userId[0],
                    'ducument': uploadedHRImage,
                    'document_type': this.commonConstants.DOCUMENTS_TYPE.HIRE_REWARD_INSURANCE,
                    'created_at': currentTime,

                };


                var hRLincenceData = await this.baseModel.createObj(hRLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);
            }


            if (hRLincenceData) {
                 /**upload pl_insurance **/
                const uploadeddPLImage = await this.FileUpload.uploadToS3(req.files.pl_insurance, this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH);

                var pLLincenceDataInsert = {
                    'user_id': userId[0],
                    'ducument': uploadeddPLImage,
                    'document_type': this.commonConstants.DOCUMENTS_TYPE.PUBLIC_LIABILITY_INSURANCE,
                    'created_at': currentTime,

                };
                var gTLincencepLLincenceDataInsert = await this.baseModel.createObj(pLLincenceDataInsert, this.tableConstants.C2C_USER_DOCUMENTS);
            }



            // data for insert  
            var deviceDataInsert = {

                'user_id': userId[0],
                'device_id': req.headers["device-id"],
                'device_token': req.headers["device-token"],
                'device_type': req.headers["device-type"],
                'created_at': currentTime,

            };

            var userID = await this.baseModel.createObj(deviceDataInsert, this.tableConstants.C2C_USER_DEVICES);

        }


        var userData = await this.baseModel.fetchJoinObj({ 'c2c_users.id': userId[0] }, 'user_id', this.tableConstants.C2C_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);
        var response = await this.commonHelpers.getLoginResponse(userData);
        return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response)


    } catch(error) {
        this.logger.error(error);
        return error;

    }



    /**
     * App login
     * @param {*} req 
     */
    async login(req) {

        try {
            // fetch the combination of email

            var userData = "";
            var signup_type = req.body.signup_type;

            // check signup type 
            if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

                // check user data 
                userData = await this.baseModel.fetchFirstObj({ 'social_id': req.body.social_id }, this.tableConstants.C2C_USERS);

                // if data not found then return error social user not found

                if (!userData) {

                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('SOCIAL_USER_NOT_FOUND')
                    };

                }



            } else { // normal login 

                userData = await this.baseModel.fetchFirstObj({ 'email': req.body.email }, this.tableConstants.C2C_USERS);

                if (!userData) {
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('USER_NOT_FOUND')
                    };

                }


                // match hash password and request body password
                const isMatch = this.passwordHash.compareSync(req.body.password, userData.password);
                if (!isMatch) {
                    // return response is password not match
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('INVALID_LOGIN_CREDENTIALS')
                    };
                }
            }




            //return response if user account inactive 
            if (userData.is_active !== this.commonConstants.STATUS.YES) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('INACTIVE_USER')
                };
            }

            //return response if user account deleted 
            if (userData.is_deleted === this.commonConstants.STATUS.DELETED) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('USER_ACCOUNT_DELETED')
                };
            }

            //return response if user account block 
            if (userData.is_block === this.commonConstants.STATUS.YES) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('USER_ACCOUNT_BLOCKED')
                };
            }

            let userQuery = {
                'id': userData.id
            };

            let updateHeaderData = {
                'device_token': '',
                'device_id': ''
            },
                whereQuery = {
                    'device_id': req.headers["device-id"]
                },
                orWhereQuery = {
                    'device_token': req.headers["device-token"]
                };

            // update device id and token if already used
            const updateResult = await this.baseModel.updateObj(updateHeaderData, whereQuery, this.tableConstants.SV_USER_DEVICES, orWhereQuery);

            let saveData = {
                'device_token': req.headers["device-token"],
                'device_id': req.headers["device-id"],
                'device_type': req.headers["device-type"]
            }

            // update device id and token in login user detail
            await this.baseModel.updateObj(saveData, userQuery, this.tableConstants.SV_USER_DEVICES);

            // get user details
            var userDetails = await this.baseModel.fetchJoinObj({ 'c2c_users.id': userData.id }, 'user_id', this.tableConstants.SV_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);

            // call helper function to get prepare login response
            const responseData = await this.commonHelpers.getLoginResponse(userDetails);

            // return login success response
            return {
                status_code: StatusCodes.OK,
                code: await this.commonHelpers.getResponseCode('SUCCESS'),
                response: responseData
            };

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /**
     * App forgot password
     * @param {*} req 
     */
    async forgotPassword(req) {
        try {
            const email = req.body.email,
                code = await this.commonHelpers.getOtp(),
                checkEmail = await this.baseModel.fetchFirstObj({ 'email': email, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED, 'is_block': this.commonConstants.STATUS.UNBLOCK, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_USERS),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            // Check if email not exist
            if (!checkEmail) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('USER_NOT_FOUND')
                };
            }

            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // sender address 
                to: email, // receiver email
                subject: 'Reset Password - ' + process.env.APP_NAME,
                template: 'forgotpassword', // the name of the template file i.e forgotpassword.handlebars
                context: {
                    code: code,
                    email: email,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    app_name: process.env.APP_NAME
                }
            };
            // send mail code
            return this.Email.sendEmail(mailOptions).then(async (emailReturn) => {

                if (emailReturn.status) {

                    await this.baseModel.updateObj({ 'pass_code': code }, { 'email': email }, this.tableConstants.C2C_USERS);

                    return {
                        status_code: StatusCodes.OK,
                        code: await this.commonHelpers.getResponseCode('SUCCESS')
                    };
                } else {
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('EMAIL_SEND_FAIL')
                    };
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
    async updatePassword(req) {
        try {

            const email = req.body.email,
                password = req.body.password,
                cnf_password = req.body.cnf_password,
                code = req.body.code,
                oldVerificationCode = await this.baseModel.fetchObjWithSingleRecord({ "email": email, 'is_deleted': this.commonConstants.STATUS.NOT_DELETED, 'is_block': this.commonConstants.STATUS.UNBLOCK, 'is_active': this.commonConstants.STATUS.YES }, ["pass_code"], this.tableConstants.C2C_USERS),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            //If code is already used
            if (oldVerificationCode.pass_code == null) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('CODE_ALREADY_USED')
                };
            }

            //Check forgot pass code match or not
            if (oldVerificationCode.pass_code != code) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('CODE_DOESNT_MATCHED')
                };
            }

            // encrypt password
            const hashPassword = await this.passwordHash.cryptPassword(password),

                // prepare data to be updated
                updateData = {
                    "password": hashPassword,
                    "updated_at": currentTime,
                    "pass_code": null
                };

            // update new password
            await this.baseModel.updateObj(updateData, { "email": email }, this.tableConstants.C2C_USERS);

            return {
                status_code: StatusCodes.OK,
                code: await this.commonHelpers.getResponseCode('SUCCESS')
            };

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }
}

module.exports = authApiService; // export module 