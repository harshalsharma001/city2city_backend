import { StatusCodes } from "http-status-codes";
import Path from "path";

class profileService {
    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants, FileUpload, passwordHash }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.FileUpload = FileUpload;
        this.passwordHash = passwordHash;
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
                userData = request.user,
                userId = userData.user_id,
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
            const userDetail = await this.baseModel.fetchObjWithSingleRecord(where, ['id', 'image'], this.tableConstants.C2C_USERS);

            // user not found response
            if (!userDetail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_FOUND")
            }

            const emailCheck = await this.baseModel.fetchObjWithSingleRecord({ 'email': requestData.email }, ['id', 'is_deleted'], this.tableConstants.C2C_USERS);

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
            const userResult = await this.baseModel.updateObj(userDataObj, where, this.tableConstants.C2C_USERS);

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
            const userInfo = await this.baseModel.fetchObjWithSelectedFieldsRow(where, selectColumn, this.tableConstants.C2C_USERS);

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

    /*
      Function to get profile data
      @userData data
    */
    async getProfile(userData) {
        try {
            // Get user id
            const userId = userData.user_id,
                folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH,
                // Define query conditions
                where = { id: userId },
                //select cloumns
                selectColumn = [
                    'first_name',
                    'last_name',
                    'dial_code',
                    'phone_number',
                    'company_name',
                    'location',
                    'longitude',
                    'latitude',
                    'unique_id',
                    'email',
                    'is_payout_enable',
                    'country_code',
                    (`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', image), image) AS profile_image`),
                    'notification_enable',
                    'user_role',
                    'signup_type'
                ]
            
            if(userData.user_role=='customer'){
                selectColumn.push('stripe_customer_id');
            }
            if(userData.user_role=='driver'){
                selectColumn.push('CalculateUserRating(id) AS rating');
            }

            // Get user data 
            const userDetail = await this.baseModel.fetchObjWithSingleRecord(where, selectColumn, this.tableConstants.C2C_USERS);

            if(userData.user_role=='driver'){
                //Parse the rating data
                userDetail.rating = JSON.parse(userDetail.rating);
            }
            
            // user not found response
            if (!userDetail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_FOUND")
            }

            if (userDetail) {
                // return login success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', userDetail)
            }
        } catch (error) {
            // Log any errors that occur
            this.logger.error(error);
            // Return the error object
            return error;
        }
    }

    /*
      Function to change password data
      @requestData userData data
    */

    async changePassword(requestData, userData) {
        try {
            // Get user id 
            const userId = userData.user_id,
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            // Prepare query
            const where = { id: userId }

            // Get user data 
            const userDetail = await this.baseModel.fetchObjWithSingleRecord(where, ["first_name", "password"], this.tableConstants.C2C_USERS);

            //check old passowrd is exits in db or not
            const isMatch = await this.passwordHash.compareSync(requestData.old_password, userDetail.password);

            if (!isMatch) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "OLD_PASSWORD_NOT_MATCH")
            }

            //Check new_password and conf_password is match or not
            if (requestData.new_password !== requestData.conf_password) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "NEW_PASSWORD_AND_CONF_PASSWORD_NOT_MATCH")
            }

            // encrypt new password
            const hashPassword = await this.passwordHash.cryptPassword(requestData.new_password);

            // update new password
            const updateData = {
                'password': hashPassword,
                'updated_at': currentTime
            }
            let updateResult = await this.baseModel.updateObj(updateData, where, this.tableConstants.C2C_USERS);

            if (updateResult) {
                // return login success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
            }
        } catch (error) {
            this.logger.error(error);
            return error
        }
    }
}

export default profileService;