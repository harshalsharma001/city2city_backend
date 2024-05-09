import { StatusCodes } from "http-status-codes";

//B2bEnquiry service
class b2bEnquiryService {

    constructor({ b2bEnquiryModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.b2bEnquiryModel = b2bEnquiryModel;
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

    async b2bEnquiryList(req) {
        try {

            let page_no = req.query.page_no;
            if (page_no <= 0 || page_no == undefined) {
                page_no = 1;
            }

            let limit = this.commonConstants.ADMIN.LIST_LIMIT,
                offset = (page_no - 1) * limit,
                search = req.query.search;

            let totalData = offset + limit,
                loadMore = false;

            const [b2bEnquiryList, b2bEnquiryCount] = await Promise.all([
                this.b2bEnquiryModel.fetchb2bEnquiryList(search, limit, offset, this.tableConstants.C2C_B2B_ENQUIRES),
                this.b2bEnquiryModel.fetchb2bEnquiryList(search, limit, offset, this.tableConstants.C2C_B2B_ENQUIRES, 1)
            ]);

            b2bEnquiryList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });

            if (totalData <= b2bEnquiryCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { b2bEnquiryList, loadMore, b2bEnquiryCount })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async deleteB2bEnquiry(req) {
        try {
            // Decrypt the id from the request parameters
            const id = this.commonHelpers.decrypt(req.params.id);

            // Define conditions for fetching B2bEnquiry data details
            const where = { id: id };

            // Fetch B2bEnquiry details from the database
            const b2bEnquiryData = await this.b2bEnquiryModel.fetchObjWithSingleRecord(where, ["id"], this.tableConstants.C2C_B2B_ENQUIRES);

            if (!b2bEnquiryData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_B2BENQUIRY_ID')
            }

            await this.b2bEnquiryModel.deleteObj(where, this.tableConstants.C2C_B2B_ENQUIRES);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

}

module.exports = b2bEnquiryService;