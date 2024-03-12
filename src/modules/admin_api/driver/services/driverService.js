import { StatusCodes } from "http-status-codes";

//Driver service
class driverService {

    constructor({ driverModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.driverModel = driverModel;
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

    async driverList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = 10,
                offset = (page_no - 1) * limit,
                search = req.query.search,
                filter_by_doc = req.query.filter_by_doc;

            let totalData = offset + limit,
                loadMore = false;

            const [driverList, driverCount] = await Promise.all([
                this.driverModel.fetchDriverList({ 'user_role': this.commonConstants.USER_TYPE.DRIVER }, filter_by_doc, search, limit, offset, this.tableConstants.C2C_USERS),
                this.driverModel.fetchDriverList({ 'user_role': this.commonConstants.USER_TYPE.DRIVER }, filter_by_doc, search, limit, offset, this.tableConstants.C2C_USERS, 1)
            ]);

            driverList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
                element.rating = JSON.parse(element.rating)
            });

            if (totalData <= driverCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { driverList, loadMore, driverCount })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async driverDetails(req) {
        try {
            let driver_id = this.commonHelpers.decrypt(req.body.driver_id),
                folderPathDoc = this.commonConstants.DOCUMENTS.FILE_UPLOAD_PATH,
                folderPathVeh = this.commonConstants.VEHICLE.FILE_UPLOAD_PATH;
            let driverData = await this.driverModel.fetchDriverDetails(driver_id, this.tableConstants.C2C_USERS);
            driverData.rating = JSON.parse(driverData.rating);

            [driverData.user_doc, driverData.user_vehicle] = await Promise.all([
                this.driverModel.fetchObjWithSelectedFieldsRow({ 'user_id': driver_id }, ['id', 'document_type', `IF(ducument != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathDoc}/', ducument), ducument) AS document_image`, 'status'], this.tableConstants.C2C_USER_DOCUMENTS),
                this.driverModel.fetchObjWithSelectedFieldsRow({ 'user_id': driver_id }, ['id', 'licence_plate_number', 'vehicle_description', `IF(vehicle_image != "", CONCAT('${process.env.S3_BASE_PATH}${folderPathVeh}/', vehicle_image), vehicle_image) AS vehicle_image`, 'is_active', 'is_deleted'], this.tableConstants.C2C_USER_VEHICLES, 'id', 'desc')
            ]);

            driverData.user_doc.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });
            driverData.user_vehicle.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { driverData })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

}

module.exports = driverService;