import Path from "path";
import { StatusCodes } from "http-status-codes";
import i18n from "~/config/i18n.config";
import {
    LocaleService
} from "~/utils/localeService";

var localeService = new LocaleService(i18n);

//masterData service
class authApiService {
    constructor({ BaseModel, authApiModel, DateTimeUtil, passwordHash, logger, Email, StripeLib, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.authApiModel = authApiModel;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.Email = Email;
        this.StripeLib = StripeLib;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;

    }

    /*
    signup 
    @req request 
   */
    async signup(req) {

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
            is_guest_user = req.body.is_guest_user,
            currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
            currentYear = this.DateTimeUtil.getCurrentYear(),
            nextYear = this.DateTimeUtil.getNextYear();


        // social signup validation for social id 
        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            fetchExistingUser = await this.baseModel.fetchFirstObj({ "social_id": social_id, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);


            //check social id exists or not
            if (fetchExistingUser) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('SOCIAL_ID_EXIST'),
                };
            }


        }

        // // if email not empty then check email 

        if (email) {

            var fetchExistingUserByEmail = await this.baseModel.fetchFirstObj({ "email": email, "is_deleted": this.commonConstants.STATUS.NO }, this.tableConstants.C2C_USERS);


            if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == signup_type && fetchExistingUserByEmail.user_role == this.commonConstants.USER_TYPE.DRIVER) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USERS_ALREADY_ASSOSIATED_WITH_DRIVER')

            }


            else if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == signup_type && fetchExistingUserByEmail.user_role == this.commonConstants.USER_TYPE.CUSTOMER) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_EXIST')


            }


            else if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == this.commonConstants.SIGNUP_TYPE.SOCIAL) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('EMAIL_LINKED_WITH_SOCIAL'),
                };
            }


            else if (fetchExistingUserByEmail && fetchExistingUserByEmail.signup_type == this.commonConstants.SIGNUP_TYPE.NORMAL) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('EMAIL_LINKED_WITH_NORMAL'),
                };
            }
        }

        // if phone _number not empty then check phone number 
        if (phone_num && dial_code) {
            var fetchExistingUserByPhoneNum = await this.baseModel.fetchFirstObj({ "dial_code": dial_code, "phone_number": phone_num, "is_deleted": this.commonConstants.STATUS.NO }, this.tableConstants.C2C_USERS);

            if (fetchExistingUserByPhoneNum) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('PHONE_NUMBER_EXIST'),
                };
            }
        }

        // data for insert  
        var insertData = {
            'first_name': first_name,
            'last_name': last_name,
            'email': email,
            'dial_code': dial_code,
            "unique_id": await this.commonHelpers.generateRandomNumericStringFromTime(8, first_name.substring(0, 1).toUpperCase()) + last_name.substring(0, 1).toUpperCase(),
            'phone_number': phone_num,
            'country_code': phone_country_code,
            'signup_type': signup_type,
            'created_at': currentTime,
        };

        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            insertData.social_id = social_id;
            insertData.social_type = social_type;

        } else {
            if (is_guest_user) {
                let randomPassword = this.commonHelpers.getRandomPassword(),
                    cryptRandomPassword = await this.passwordHash.cryptPassword(randomPassword);
                insertData.password = cryptRandomPassword;

                const mailOptions = {
                    from: process.env.SMTP_FROM_MAIL, // sender address 
                    to: email, // receiver email
                    subject: `Your ${process.env.APP_NAME} login credentials`,
                    template: 'guestUserEmail', // the name of the template file i.e guestUserEmail.handlebars
                    context: {
                        email: email,
                        password: randomPassword,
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

            } else {
                // password crypt 
                let cryptPassword = await this.passwordHash.cryptPassword(password)
                insertData.password = cryptPassword;
            }

        }
        // return false;

        var userId = await this.baseModel.createObj(insertData, this.tableConstants.C2C_USERS);

        if (userId) {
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

        // create stripe customer id start
        await this.StripeLib.createCustomer(email).then(
            async (customer) => {
                if (customer.id) {
                    const updateData = {
                        stripe_customer_id: customer.id,
                    };
                    const updatedData = await this.authApiModel.updateObj(updateData, { 'id': userId[0] }, this.tableConstants.C2C_USERS);

                }
            }
        );

        var userData = await this.baseModel.fetchJoinObj({ 'c2c_users.id': userId[0], "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, 'user_id', this.tableConstants.C2C_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);
        var response = await this.commonHelpers.getLoginResponse(userData);

        if (!is_guest_user) {
            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // sender address 
                to: userData.email, // receiver email
                subject: `Welcome to ${process.env.APP_NAME}`,
                template: 'welcomeEmail', // the name of the template file i.e welcomeEmail.handlebars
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
                    console.log('welcome mail sent', emailReturn);
                }

            })
        }

        let adminDetail = await this.baseModel.fetchFirstObj({ is_active: this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

        var notificationData = {
            "sender_id": userId[0],
            "receiver_id": adminDetail.id,
            "sender_type": this.commonConstants.NOTIFICATION_USER_TYPE.CUSTOMER,
            "receiver_type": this.commonConstants.NOTIFICATION_USER_TYPE.ADMIN,
            "type": this.commonConstants.NOTIFICATION_TYPE.USER,
            "type_id": userId[0],
            "title": "New customer",
            "action": "new_customer",
            "description": `<strong>${userData.first_name} ${userData.last_name}</strong> ${localeService.translate("NOTIFY_NEW_CUSTOMER_SIGNUP")}`,
        }

        await this.commonHelpers.setNotification(notificationData);

        //Get welcome coupon code
        let welcomeCoupon = await this.baseModel.fetchObjWithSingleRecord({ is_active: this.commonConstants.STATUS.YES, coupon_category: this.commonConstants.COUPON.CATEGORY.WELCOME }, ['coupon_code'],this.tableConstants.C2C_COUPONS);

        if( welcomeCoupon != undefined ) {

            const welcomeMailOptions = {
                from: process.env.SMTP_FROM_MAIL, // sender address 
                to: userData.email, // receiver email
                subject: `Welcome to ${process.env.APP_NAME}`,
                template: 'welcomeCouponEmail', // the name of the template file i.e welcomeCouponEmail.handlebars
                context: {
                    fullname: `${userData.first_name} ${userData.last_name}`,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    logo_img: `${process.env.ASSETS_URL_BASE}/image/logo.png`,
                    app_name: process.env.APP_NAME,
                    currentYear: currentYear,
                    nextYear: nextYear,
                    welcomeCoupon: welcomeCoupon?.coupon_code  
                }
            };

            await this.Email.sendEmail(welcomeMailOptions);
        }
       
        return {
            status_code: StatusCodes.OK,
            code: await this.commonHelpers.getResponseCode('SUCCESS'),
            response: response
        };

    } catch(error) {
        console.log(error);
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
                userData = await this.baseModel.fetchFirstObj({ 'social_id': req.body.social_id, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                // if data not found then return error social user not found

                if (!userData) {

                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('SOCIAL_USER_NOT_FOUND')
                    };

                }

            } else { // normal login 

                userData = await this.baseModel.fetchFirstObj({ 'email': req.body.email, "is_deleted": this.commonConstants.STATUS.NOT_DELETED }, this.tableConstants.C2C_USERS);

                if (!userData) {
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('USER_NOT_FOUND')
                    };

                } else {

                    if (userData.signup_type == this.commonConstants.SIGNUP_TYPE.SOCIAL) {

                        return {
                            status_code: StatusCodes.BAD_REQUEST,
                            code: await this.commonHelpers.getResponseCode('EMAIL_LINKED_WITH_SOCIAL')
                        };
                    }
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

            /** Check user type   */

            if (userData.user_role != this.commonConstants.USER_TYPE.CUSTOMER) {

                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USERS_ALREADY_ASSOSIATED_WITH_DRIVER')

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


            let saveUserData = {
                'last_login': this.DateTimeUtil.getCurrentTimeObjForDB()


            }

            let userQuery = {
                'id': userData.id
            };

            // update device id and token in login user detail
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

            // update device id and token if already used
            const updateResult = await this.baseModel.updateSession(updateHeaderData, whereQuery, this.tableConstants.C2C_USER_DEVICES, andWhereQuery);

            let saveData = {
                'device_token': req.headers["device-token"],
                'device_id': req.headers["device-id"],
                'device_type': req.headers["device-type"],
                "updated_at": this.DateTimeUtil.getCurrentTimeObjForDB(),

            }

            let userDeviceQuery = {
                'user_id': userData.id
            };

            // update device id and token in login user detail
            await this.baseModel.updateObj(saveData, userDeviceQuery, this.tableConstants.C2C_USER_DEVICES);

            // get user details
            var userDetails = await this.baseModel.fetchJoinObj({ 'c2c_users.id': userData.id }, 'user_id', this.tableConstants.C2C_USER_DEVICES, 'id', this.tableConstants.C2C_USERS);

            // call helper function to get prepare login response
            const responseData = await this.commonHelpers.getLoginResponse(userDetails);

            // return login success response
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
            } else {
                if (checkEmail && checkEmail.signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {
                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('EMAIL_LINKED_WITH_SOCIAL')
                    };

                }

            }

            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // sender address 
                to: email, // receiver email
                subject: 'Reset Password - ' + process.env.APP_NAME,
                template: 'forgotpassword', // the name of the template file i.e forgotpassword.handlebars
                context: {
                    code: code,
                    email: email,
                    admin_base_url: process.env.ASSETS_URL_BASE + '/',
                    app_name: process.env.APP_NAME
                }
            };
            // send mail code
            return this.Email.sendEmail(mailOptions).then(async (emailReturn) => {

                if (emailReturn.status) {
                    await this.baseModel.updateObj({ 'pass_code': code }, { 'email': email }, this.tableConstants.C2C_USERS);

                    return {
                        status_code: StatusCodes.OK,
                        code: await this.commonHelpers.getResponseCode('SUCCESS'),
                        response: code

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

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

            // return {
            //     status_code: StatusCodes.OK,
            //     code: await this.commonHelpers.getResponseCode('SUCCESS')
            // };

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }
}



module.exports = authApiService; // export module 