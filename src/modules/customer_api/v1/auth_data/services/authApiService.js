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
        var first_name = req.body.first_name,
            last_name = req.body.last_name,
            email = req.body.email,
            user_type = req.body.user_type,
            password = req.body.password,
            dial_code = req.body.dial_code,
            phone_country_code = req.body.phone_country_code,
            phone_num = req.body.phone_num,
            currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

        // check email and phone number 
        var fetchExistingUser = await this.baseModel.fetchFirstObj({ "email": email }, this.tableConstants.SV_USERS, { "dial_code": dial_code, "phone_number": phone_num });



        if (fetchExistingUser && fetchExistingUser.email == email) {
            console.log('conditionCheck');
            return {
                status_code: StatusCodes.BAD_REQUEST,
                code: await this.commonHelpers.getResponseCode('EMAIL_EXIST'),
            };
        } else if (fetchExistingUser && (fetchExistingUser.phone_number == phone_num && fetchExistingUser.dial_code == dial_code)) {
            return {
                status_code: StatusCodes.BAD_REQUEST,
                code: await this.commonHelpers.getResponseCode('PHONE_NUMBER_EXIST'),
            };
        }


        let cryptPassword = await this.passwordHash.cryptPassword(password)

        // data for insert  
        var insertData = {
            'first_name': first_name,
            'last_name': last_name,
            'email': email,
            'password': cryptPassword,
            'dial_code': dial_code,
            'phone_number': phone_num,
            'country_code': phone_country_code,
            'created_at': currentTime,

        };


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
}

module.exports = authApiService; // export module 