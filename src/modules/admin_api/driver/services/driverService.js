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
                search = req.query.search;

            const totalData = offset + limit,
                loadMore = false;

            const [driverList, driverCount] = await Promise.all([
                this.driverModel.fetchDriverList({ 'user_role': this.commonConstants.USER_TYPE.DRIVER }, search, limit, offset, this.tableConstants.C2C_USERS),
                this.driverModel.fetchDriverList({ 'user_role': this.commonConstants.USER_TYPE.DRIVER }, search, limit, offset, this.tableConstants.C2C_USERS, 1)
            ]);

            driverList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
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
            let driver_id = this.commonHelpers.decrypt(req.body.driver_id);

            let driverData = await this.driverModel.fetchDriverDetails(driver_id, this.tableConstants.C2C_USERS);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { driverData })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

}

module.exports = driverService;