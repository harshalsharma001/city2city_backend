import Path from "path";
import { StatusCodes } from "http-status-codes";

//profile service
class profileService {

    constructor({ adminProfileModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.profileModel = adminProfileModel;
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

    }

    async fetchProfileData(req) {
        try {
            const where = {
                'id': req.user.user_id
            };
            let profileData = await this.profileModel.fetchObj(where, this.tableConstants.C2C_ADMIN);
            const folderPathDefault = this.commonConstants.USERPLACEHOLDER.FILE_UPLOAD_PATH;
            const folderPath = this.commonConstants.ADMIN_CONSTANT.FILE_UPLOAD_PATH;
            profileData.forEach(element => {
                delete element.password;
                element.id = this.commonHelpers.encrypt(element.id);
                element.profile_img = element.profile_img == null ? `${process.env.S3_BASE_PATH}${folderPathDefault}/user_placeholder.jpg` : `${process.env.S3_BASE_PATH}${folderPath}/${element.profile_img}`
            });

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', profileData);

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async changePassword(req) {
        try {

            const old_password = req.body.old_password,
                password = req.body.password;

            const where = {
                'id': req.user.user_id
            };

            if (req.user.user_role != this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_TYPE_TO_BE_ADMIN");
            }

            // get detail from admin table using id
            let adminData = await this.profileModel.fetchObjWithSingleRecord(where, ["password"], this.tableConstants.C2C_ADMIN);

            const isMatch = this.passwordHash.compareSync(old_password, adminData.password);

            if (!isMatch) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "OLD_PASSWORD_DOES_NOT_MATCH");
            }

            /** Encrypt password */
            const hashPassword = await this.passwordHash.cryptPassword(password),

                /** Prepare data to be updated */
                updateData = {
                    "password": hashPassword,
                    "updated_at": this.DateTimeUtil.getCurrentTimeObjForDB()
                };

            /** Update new password */
            await this.profileModel.updateObj(updateData, where, this.tableConstants.C2C_ADMIN);

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');


        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async updateProfile(req) {
        try {
            const where = {
                'id': req.user.user_id
            },
                full_name = req.body.full_name;
            let updateData = {
                'fullname': full_name,
                "updated_at": this.DateTimeUtil.getCurrentTimeObjForDB()
            };

            if (req.user.user_role != this.commonConstants.USER_TYPE.ADMIN) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_TYPE_TO_BE_ADMIN");
            }

            // get detail from admin table using id
            let adminData = await this.profileModel.fetchObjWithSingleRecord(where, ["profile_img"], this.tableConstants.C2C_ADMIN);

            if (req.files) {
                let profile_img = req.files.profile_img;
                if (Math.round(profile_img.size) > this.commonConstants.ADMIN_CONSTANT.MAX_ALLOW_SIZE) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "IMAGE_SIZE_IS_GREATOR");
                }

                //Checking extention of profile_img
                const extensionName = Path.extname(profile_img.name).toLowerCase(),
                    allowedExtention = this.commonConstants.ADMIN_CONSTANT.ALLOW_EXTENSIONS;
                    
                if (!allowedExtention.includes(extensionName)) {
                    // set response
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "EXTENSION_NOT_ALLOWED");
                }

                var uploadeProfileImg = await this.FileUpload.uploadToS3(profile_img, this.commonConstants.ADMIN_CONSTANT.FILE_UPLOAD_PATH);
                updateData.profile_img = uploadeProfileImg;

            }
            
            const updateProfile = this.profileModel.updateObj(updateData, where, this.tableConstants.C2C_ADMIN);

            if (uploadeProfileImg && updateProfile) {
                let deleteImg = `${this.commonConstants.UPLOAD_PATH}${this.commonConstants.ADMIN_CONSTANT.FILE_UPLOAD_PATH}/${adminData.profile_img}`;

                await this.FileUpload.deleteFile(deleteImg);
            }

            if (updateProfile) {
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, "SUCCESS");
            }

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

module.exports = profileService;