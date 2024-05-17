import { StatusCodes } from "http-status-codes";
import Path from "path";

class authService {
    constructor({ BaseModel, logger, DateTimeUtil, passwordHash, Email, JwtAuthSecurity, commonHelpers, commonConstants, tableConstants, authModel }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.passwordHash = passwordHash;
        this.Email = Email;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.authModel = authModel;

    }

    /*
     * Admin Login
     * @requestData
    */

    async adminLogin(requestData, requestHeader) {
        try {
            // set where condition for check exist a  
            const where = {
                'email': requestData.email
            },
                folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH,
                selectColumn = [
                    "id",
                    "fullname",
                    "email",
                    "is_active",
                    "password",
                    (`IF(profile_img != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', profile_img), profile_img) AS profile_image`),
                    "device_token",
                    "device_type",
                    "device_id"
                ];

            // get detail from admin table using email id
            let adminData = await this.authModel.fetchObjWithSingleRecord(where, selectColumn, this.tableConstants.C2C_ADMIN);

            if (!adminData) {
                /** Return response when data not get */
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')
            }

            // match hash password and request body password
            const isMatch = this.passwordHash.compareSync(requestData.password, adminData.password);
            if (!isMatch) {
                // return response is password not match
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_LOGIN_CREDENTIALS')
            }
console.log("adminData",adminData);
            //return response if admin account incavtive 
            if (adminData.is_active !== this.commonConstants.STATUS.ACTIVE) {
                console.log("it is place");
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INACTIVE_USER')
            }

            const query = {
                'device_id': requestHeader["device-id"],
                'admin_id': adminData.id
            }
            // fetch device data
            let deviceData = await this.authModel.fetchObjWithSingleRecord(query, ['id'], this.tableConstants.C2C_USER_DEVICES);

            let updateData = {
                'device_token': requestHeader["device-token"],
                'device_id': requestHeader["device-id"],
                'device_type': requestHeader["device-type"],
                'created_at': this.DateTimeUtil.getCurrentTimeObjForDB(),
                'admin_id': adminData.id,
                "updated_at": this.DateTimeUtil.getCurrentTimeObjForDB(),
            }
            if (deviceData) {
                delete updateData.created_at;
                delete updateData.admin_id;
                await this.authModel.updateObj(updateData, { 'id': deviceData.id }, this.tableConstants.C2C_USER_DEVICES);
            } else {
                delete updateData.updated_at;
                await this.authModel.createObj(updateData, this.tableConstants.C2C_USER_DEVICES);
            }

            /** Update device id and token in login user detail */
            // await this.authModel.updateObj(updateData, where, this.tableConstants.C2C_ADMIN);
            const adminType = this.commonConstants.USER_TYPE.ADMIN;

            //Assing device values in adminDataObj
            // adminData.device_id = requestHeader["device-id"];
            adminData.device_id = requestHeader["device-id"];

            //call helper function to get prepare login response
            let responseData = await this.commonHelpers.getLoginResponse(adminData, adminType);

            // return login success response
            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', responseData)


        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    /*
     * Admin forgot password
     * @requestData
    */
    async forgotPassword(requestData) {

        try {
            const email = requestData.email,
                code = await this.commonHelpers.getOtp(),
                checkEmail = await this.authModel.fetchFirstObj({ 'email': email, 'is_active': this.commonConstants.STATUS.YES }, this.tableConstants.C2C_ADMIN);

            /** Check if email not exist */
            if (!checkEmail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'USER_NOT_FOUND')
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
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    app_name: process.env.APP_NAME
                }
            };

            /** Send email code  */
            return this.Email.sendEmail(mailOptions).then(async (emailReturn) => {

                if (emailReturn.status) {

                    await this.baseModel.updateObj({ 'pass_code': code }, { 'email': email }, this.tableConstants.C2C_ADMIN);

                    return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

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
     * Reset password
     * @param {*} requestData 
    */
    async resetPassword(requestData) {
        try {

            const email = requestData.email,
                password = requestData.password,
                cnf_password = requestData.cnf_password,
                code = requestData.code,
                oldVerificationCode = await this.authModel.fetchObjWithSingleRecord({ "email": email, 'is_active': this.commonConstants.STATUS.YES }, ["pass_code"], this.tableConstants.C2C_ADMIN),
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            // Check if the provided verification code for password reset matches the stored code
            if (!oldVerificationCode || oldVerificationCode.pass_code != code) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CODE_DOESNT_MATCHED')
            }

            /** If code is already used */
            if (oldVerificationCode.pass_code == null) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'CODE_ALREADY_USED')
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
            await this.baseModel.updateObj(updateData, { "email": email }, this.tableConstants.C2C_ADMIN);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

module.exports = authService