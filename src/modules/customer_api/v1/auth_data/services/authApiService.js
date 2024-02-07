import Path from "path";
import { StatusCodes } from "http-status-codes";

//masterData service
class authApiService {
    constructor({ BaseModel, authApiModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.authApiModel = authApiModel;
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
        this.baseModel = BaseModel;

    }

    /*
    signup 
    @req request 
   */
    async signup(req) {

        var fetchExistingUser = ""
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
            currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();


        // social signup validation for social id 
        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            fetchExistingUser = await this.baseModel.fetchFirstObj({ "social_id": social_id }, this.tableConstants.SV_USERS);


            if (fetchExistingUser && fetchExistingUser.social_id == social_id) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('SOCIAL_ID_EXIST'),
                };
            }


        }

        // if email not empty then check email 
        if (email) {
            var fetchExistingUserByEmail = await this.baseModel.fetchFirstObj({ "email": email }, this.tableConstants.SV_USERS);

            if (fetchExistingUserByEmail && fetchExistingUserByEmail.email == email) {
                return {
                    status_code: StatusCodes.BAD_REQUEST,
                    code: await this.commonHelpers.getResponseCode('EMAIL_EXIST'),
                };
            }
        }
        // if phone _number not empty then check phone number 
        if (phone_num && dial_code) {
            var fetchExistingUserByPhoneNum = await this.baseModel.fetchFirstObj({ "dial_code": dial_code, "phone_number": phone_num }, this.tableConstants.SV_USERS);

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
            'created_at': currentTime,
        };

        if (signup_type === this.commonConstants.SIGNUP_TYPE.SOCIAL) {

            insertData.social_id = social_id;
            insertData.social_type = social_type;


        } else {
            insertData.password = cryptPassword;

        }
        // return false;

        var userId = await this.baseModel.createObj(insertData, this.tableConstants.SV_USERS);

        if (userId) {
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


        var userData = await this.baseModel.fetchJoinObj({ 'swiftvan_users.id': userId[0] }, 'user_id', this.tableConstants.SV_USER_DEVICES, 'id', this.tableConstants.SV_USERS);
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
                userData = await this.baseModel.fetchFirstObj({ 'social_id': req.body.social_id }, this.tableConstants.SV_USERS);

                // if data not found then return error social user not found

                if (!userData) {

                    return {
                        status_code: StatusCodes.BAD_REQUEST,
                        code: await this.commonHelpers.getResponseCode('SOCIAL_USER_NOT_FOUND')
                    };

                }



            } else { // normal login 

                userData = await this.baseModel.fetchFirstObj({ 'email': req.body.email }, this.tableConstants.SV_USERS);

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
            var userDetails = await this.baseModel.fetchJoinObj({ 'swiftvan_users.id': userData.id }, 'user_id', this.tableConstants.SV_USER_DEVICES, 'id', this.tableConstants.SV_USERS);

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
}

module.exports = authApiService; // export module 