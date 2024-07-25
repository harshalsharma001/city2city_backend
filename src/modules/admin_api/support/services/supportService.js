import { StatusCodes } from "http-status-codes";
import { log } from "winston";
import { Console } from "winston/lib/winston/transports";


//support service
class supportService {

    constructor({ supportModel, DateTimeUtil, passwordHash, logger, Email, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants }) {
        this.supportModel = supportModel;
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

    async categoryName() {

    }

    async supportList(req) {
        try {
            let page_no = req.query.page_no || 1;
            let limit = this.commonConstants.ADMIN.LIST_LIMIT;
            let offset = (page_no - 1) * limit;

            const listType = req.query.list_type;
            const userType = (listType == "customer") ? this.commonConstants.USER_TYPE.CUSTOMER : this.commonConstants.USER_TYPE.DRIVER;

            const [fetchSupport, supportListCount] = await Promise.all([
                this.supportModel.fetchSupportList({ 'c2c_supports.user_role': userType }, this.tableConstants.C2C_SUPPORTS, limit, offset),
                this.supportModel.fetchSupportList({ 'c2c_supports.user_role': userType }, this.tableConstants.C2C_SUPPORTS, 0, 0, 1)
            ]);

            let newArr = [];

            for (let element of fetchSupport) {
                let tempStr = '';
                let query = { id: element.support_category_id };

                // Fetch category recursively
                while (query.id !== 0) {
                    const fetchCategory = await this.supportModel.fetchObjWithSelectedFields(query, ['name', 'parent_id'], this.tableConstants.C2C_SUPPORT_CATEGORIES);
                    if (fetchCategory.length > 0) {
                        tempStr = (tempStr === '') ? fetchCategory[0].name : `${tempStr}>${fetchCategory[0].name}`;
                        query.id = fetchCategory[0].parent_id;
                    } else {
                        query.id = 0; // Exit loop if no parent category found
                    }
                }

                newArr.push({
                    id: await this.commonHelpers.encrypt(element.id),
                    user_id: await this.commonHelpers.encrypt(element.user_id),
                    support_category_id: await this.commonHelpers.encrypt(element.support_category_id),
                    title: element.title,
                    description: element.description,
                    email: element.email,
                    first_name: element.first_name,
                    last_name: element.last_name,
                    profile_image: element.profile_image,
                    is_reply: element.is_reply,
                    category: tempStr,
                    date: element.created_at
                });
            }

            let loadMore = offset + limit < supportListCount;

            return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { supportList: newArr, loadMore, supportListCount });

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

    async deleteSupportData(req) {
        try {
            // Decrypt the id from the request parameters
            const support_id = this.commonHelpers.decrypt(req.query.support_id);

            // Define conditions for fetching support data details
            const where = { 'id': support_id };

            // Fetch support details from the database
            const supportData = await this.supportModel.fetchObjWithSingleRecord(where, ["id"], this.tableConstants.C2C_SUPPORTS);

            if (!supportData) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_SUPPORT_ID')
            }

            await this.supportModel.deleteObj(where, this.tableConstants.C2C_SUPPORTS);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }

    async replySupport(req) {
        try {
            const reply = req.body.reply,
                replyData = {
                    'type': this.commonConstants.REPLY_TYPE.SUPPORT,
                    'reply': reply
                },
                support_id = await this.commonHelpers.decrypt(req.body.support_id),
                fetchSupport = await this.supportModel.fetchSupportData({ 'c2c_supports.id': support_id }, this.tableConstants.C2C_SUPPORTS),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();

            if (!fetchSupport) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_SUPPORT_ID')
            }
            replyData.support_id = support_id;

            /** Code for email  */
            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: fetchSupport.email, // Receiver email
                subject: 'Support revert - ' + process.env.APP_NAME,
                template: 'replysupport', // The name of the template file i.e replysupport.handlebars
                context: {
                    description: reply,
                    title: fetchSupport.title,
                    email: fetchSupport.email,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    appName: process.env.APP_NAME,
                    currentYear: currentYear,
                    nextYear: nextYear
                }
            };

            /** Send email code  */
            return this.Email.sendEmail(mailOptions).then(async (emailReturn) => {

                if (emailReturn.status) {

                    const saveReply = await this.supportModel.createObj(replyData, this.tableConstants.C2C_REPLIES);

                    if (saveReply) {
                        return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                    }

                } else {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')

                }
            })

        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }
}

module.exports = supportService;