import { StatusCodes } from "http-status-codes";

//Customer service
class customerService {

    constructor({ customerModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.customerModel = customerModel;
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

    async customerList(req) {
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

            const [customerList, customerCount] = await Promise.all([
                this.customerModel.fetchCustomerList({ 'user_role': this.commonConstants.USER_TYPE.CUSTOMER }, search, limit, offset, this.tableConstants.C2C_USERS),
                this.customerModel.fetchCustomerList({ 'user_role': this.commonConstants.USER_TYPE.CUSTOMER }, search, limit, offset, this.tableConstants.C2C_USERS, 1)
            ]);

            customerList.forEach(element => {
                element.id = this.commonHelpers.encrypt(element.id)
            });

            if (totalData <= customerCount) {
                loadMore = true;
            }

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { customerList, loadMore, customerCount })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async customerDetails(req) {
        try {
            let customer_id = this.commonHelpers.decrypt(req.body.customer_id);

            let customerData = await this.customerModel.fetchCustomerDetails(customer_id, this.tableConstants.C2C_USERS);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { customerData })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

}

module.exports = customerService;