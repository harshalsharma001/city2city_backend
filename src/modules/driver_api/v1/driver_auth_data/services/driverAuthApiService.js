import Path from "path";
import { StatusCodes } from "http-status-codes";

//masterData service
class authApiService {
    constructor({ BaseModel, DateTimeUtil, passwordHash, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, tableConstants }) {
        this.DateTimeUtil = DateTimeUtil;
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


        // var check = await this.FileUpload.assumeRoleAndAccessS3();
        // console.log('check', check);
        //     return false;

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
            lincense_plate_number = req.body.lincense_plate_num,
            vehicle_id = req.body.vehicle_id,
            vehicle_colour_id = req.body.vehicle_colour_id,
            vehicle_year = req.body.vehicle_year,
            vehicle_description = req.body.vehicle_description;


        // validation error for image :--
        //   // check image 
        if (req.files == undefined) {
            return {
                status_code: StatusCodes.BAD_REQUEST,
                code: await this.commonHelpers.getResponseCode('VEHICLE_IMAGE_REQUIRED') // return error for image 
            };
        }

         // check size of vehicle image 
        const vehicle_image = req.files.vehicle_image;
         // Checking image size
         if (Math.round(vehicle_image.size) >= this.commonConstants.VEHICLE.MAX_ALLOW_SIZE) {
            return {
                 status_code: StatusCodes.BAD_REQUEST,
                 code: await this.commonHelpers.getResponseCode(
                     "VEHICLE_PICTURE_SIZE_LIMIT"
                 ),
            };
        }


        // Checking extension for vehicle image 
        const extensionName = Path.extname(vehicle_image.name).toLowerCase(),
            allowedExtention = this.commonConstants.VEHICLE.ALLOW_EXTENSIONS;

        if (!allowedExtention.includes(extensionName)) {
            return {
                status_code: StatusCodes.BAD_REQUEST,
                code: await this.commonHelpers.getResponseCode(
                    "VEHICLE_INVALID_EXTENTION"
                ),
            };
        }




        // // valodation for driving lincence
        // if (req.files.driving_lincence == undefined) {
        //     return {
        //         status_code: StatusCodes.BAD_REQUEST,
        //         code: await this.commonHelpers.getResponseCode('DRIVING_LINCENCE_REQUIRED') // return error for image 
        //     };
        // }


        // // valodation get insurance
        // if (req.files.gt_insurance == undefined) {
        //     return {
        //         status_code: StatusCodes.BAD_REQUEST,
        //         code: await this.commonHelpers.getResponseCode('GOODS_IN_TRANSIT_INSURANCE_REQUIRED') // return error for image 
        //     };
        // }

        // // valodation fot get hire & reward insurance
        // if (req.files.hr_insurance == undefined) {
        //     return {
        //         status_code: StatusCodes.BAD_REQUEST,
        //         code: await this.commonHelpers.getResponseCode('HIRE & REWARD INSURANCE_REQUIRED') // return error for image 
        //     };
        // }

        // // valodation fot get public liability insurance
        // if (req.files.pl_insurance == undefined) {
        //     return {
        //         status_code: StatusCodes.BAD_REQUEST,
        //         code: await this.commonHelpers.getResponseCode('PUBLIC LIABILITY INSURANCE REQUIRED') // return error for image 
        //     };
        // }



        // social signup validation for social id 
        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            fetchExistingUser = await this.baseModel.fetchFirstObj({ "social_id": social_id }, this.tableConstants.C2C_USERS);


            //check social id exists or not
            if (fetchExistingUser && fetchExistingUser.social_id == social_id) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('SOCIAL_ID_EXIST'),
                };
            }


        }

        // if email not empty then check email 
        if (email) {
            var fetchExistingUserByEmail = await this.baseModel.fetchFirstObj({ "email": email }, this.tableConstants.C2C_USERS);

            if (fetchExistingUserByEmail && fetchExistingUserByEmail.email == email) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('EMAIL_EXIST'),
                };
            }
        }
        // if phone _number not empty then check phone number 
        if (phone_num && dial_code) {
            var fetchExistingUserByPhoneNum = await this.baseModel.fetchFirstObj({ "dial_code": dial_code, "phone_number": phone_num }, this.tableConstants.C2C_USERS);

            if (fetchExistingUserByPhoneNum && (fetchExistingUserByPhoneNum.phone_number == phone_num && fetchExistingUserByPhoneNum.dial_code == dial_code)) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('PHONE_NUMBER_EXIST'),
                };
            }
        }

        // password crypt 
        let cryptPassword = await this.passwordHash.cryptPassword(password)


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

        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            insertData.social_id = social_id;
            insertData.social_type = social_type;


        } else {
            insertData.password = cryptPassword;

        }


        // return false;
        var userId = await this.baseModel.createObj(insertData, this.tableConstants.C2C_USERS);
        if (userId) {
            //     // data for insert  
            //     var deviceDataInsert = {
            //         'user_id': userId[0],
            //         'vehicle_id': vehicle_id,
            //         'colour_id': vehicle_colour_id,
            //         'year': year,
            //         'vehicle_image': vehicle_image,
            //         'vehicle_description': vehicle_description,
            //         'created_at': currentTime,
    
            //     };

            // var vehicleData = await this.baseModel.createObj(deviceDataInsert, this.tableConstants.SV_USER_DEVICES);



            // data for insert  
            var deviceDataInsert = {

                'user_id': userId[0],
                'device_id': req.headers["device-id"],
                'device_token': req.headers["device-token"],
                'device_type': req.headers["device-type"],
                'created_at': currentTime,

            };
            var userID = await this.baseModel.createObj(deviceDataInsert, this.tableConstants.SV_USER_DEVICES);

        }


        var userData = await this.baseModel.fetchJoinObj({ 'c2c_users.id': userId[0] }, 'user_id', this.tableConstants.SV_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);
        var response = await this.commonHelpers.getLoginResponse(userData);



        return {
            status_code: StatusCodes.OK,
            code: await this.commonHelpers.getResponseCode('SUCCESS'),
            response: response
        };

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