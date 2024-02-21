import { StatusCodes } from "http-status-codes";
import Path from "path";

class profileService {
    constructor({ BaseModel, DateTimeUtil, logger, commonHelpers, commonConstants, tableConstants, FileUpload }) {
        this.DateTimeUtil = DateTimeUtil;
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.FileUpload = FileUpload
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
                currentTime = this.DateTimeUtil.getCurrentTimeObjForDB();

            // Define query conditions
            const where = { id: userId };

            // Check file is empty or not 
            if (!requestFiles) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PROFILE_IMAGE_REQUIRED')
            }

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

            // Get user data 
            const userDetail = await this.baseModel.fetchObjWithSingleRecord(where, ['id'], this.tableConstants.C2C_USERS);

            // user not found response
            if (!userDetail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_FOUND")
            }

            /** Upload profile image **/
            const uploadProfileImage = await this.FileUpload.uploadToS3(profileImage, this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH);

            /** If profile image not uploded then return error **/
            if (!uploadProfileImage) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
            }

            /** Data for update  **/
            const userDataObj = {
                'first_name': requestData.first_name,
                'last_name': requestData.last_name,
                'dial_code': requestData.dial_code,
                'phone_number': requestData.phone_number,
                'image': uploadProfileImage,
                'updated_at': currentTime
            };

            //Update data of in user table
            const userResult = await this.baseModel.updateObj(userDataObj, where, this.tableConstants.C2C_USERS);

            if (userResult) {
                // return login success response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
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
                    'email',
                    (`IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', image), image) AS profile_image`)
                ]

            // Get user data 
            const userDetail = await this.baseModel.fetchObjWithSingleRecord(where, selectColumn, this.tableConstants.C2C_USERS);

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
}

export default profileService;