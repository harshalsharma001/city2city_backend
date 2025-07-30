
const { StatusCodes } = require("http-status-codes");
const Path = require("path");

class AdminCustomerProfileService {
  constructor({ db, DateTimeUtil, logger, commonConstants, tableConstants, FileUpload, passwordHash, commonHelpers, BaseModel }) {
    this.db = db;
    this.DateTimeUtil = DateTimeUtil;
    this.logger = logger;
    this.commonConstants = commonConstants;
    this.tableConstants = tableConstants;
    this.FileUpload = FileUpload;
    this.passwordHash = passwordHash;
    this.commonHelpers = commonHelpers;
    this.baseModel = BaseModel;
  }

  async updateProfile(request) {
    try {
      const requestData = request.body,
        requestFiles = request.files,
        customerId = this.commonHelpers.decrypt(request.params.customer_id),
        currentTime = this.DateTimeUtil.getCurrentTimeObjForDB(),
        folderPath = this.commonConstants.USER_PROFILE.FILE_UPLOAD_PATH;

      const where = { id: customerId };
      let uploadProfileImage;

      let userDataObj = {
        first_name: requestData.first_name,
        last_name: requestData.last_name,
        dial_code: requestData.dial_code,
        company_name: requestData.company_name || null,
        phone_number: requestData.phone_number,
        country_code: requestData.country_code,
        email: requestData.email,
        updated_at: currentTime
      };

      if (requestData.location) userDataObj.location = requestData.location;
      if (requestData.latitude) userDataObj.latitude = requestData.latitude;
      if (requestData.longitude) userDataObj.longitude = requestData.longitude;

      const userDetail = await this.baseModel.fetchObjWithSingleRecord(where, ['id', 'image'], this.tableConstants.C2C_USERS);

      if (!userDetail) {
        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "USER_NOT_FOUND");
      }

      const emailCheck = await this.baseModel.fetchObjWithSingleRecord(
        { email: requestData.email, is_deleted: this.commonConstants.STATUS.NO },
        ['id', 'is_deleted'],
        this.tableConstants.C2C_USERS,
        { id: customerId }
      );

      if (emailCheck) {
        return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, "EMAIL_EXIST");
      }

      if (requestFiles?.profile_image) {
        const profileImage = requestFiles.profile_image;

        if (Math.round(profileImage.size) >= this.commonConstants.USER_PROFILE.MAX_ALLOW_SIZE) {
          return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PROFILE_PICTURE_SIZE_LIMIT');
        }

        const extensionName = Path.extname(profileImage.name).toLowerCase(),
          allowedExt = this.commonConstants.USER_PROFILE.ALLOW_EXTENSIONS;

        if (!allowedExt.includes(extensionName)) {
          return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PROFILE_INVALID_EXTENTION');
        }

        uploadProfileImage = await this.FileUpload.uploadToS3(profileImage, folderPath);
        if (!uploadProfileImage) {
          return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_UPLOAD_IMAGE');
        }

        if (userDetail.image) {
          await this.FileUpload.deleteFile(`${this.commonConstants.UPLOAD_PATH}${folderPath}/${userDetail.image}`);
        }


        userDataObj.image = uploadProfileImage;
      }

      const userResult = await this.baseModel.updateObj(userDataObj, where, this.tableConstants.C2C_USERS);

      const selectColumn = [
        'first_name', 'last_name', 'dial_code', 'phone_number', 'location',
        'longitude', 'latitude', 'unique_id', 'email', 'company_name', 'country_code',
        `IF(image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPath}/', image), image) AS profile_image`
      ];

      const userInfo = await this.baseModel.fetchObjWithSelectedFieldsRow(where, selectColumn, this.tableConstants.C2C_USERS);

      return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', userInfo);

    } catch (error) {
      this.logger.error(error);
      return await this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR');
    }
  }
}

module.exports = AdminCustomerProfileService;

