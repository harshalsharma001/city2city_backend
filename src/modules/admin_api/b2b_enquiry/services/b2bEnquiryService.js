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

            if (totalData < b2bEnquiryCount) {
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

    async replyEnquiry(req) {
        try {
            const reply = req.body.reply,
                replyData = {
                    'type': this.commonConstants.REPLY_TYPE.ENQUIRY,
                    'reply': reply
                },
                enquiry_id = await this.commonHelpers.decrypt(req.body.enquiry_id),
                fetchEnquiry = await this.b2bEnquiryModel.fetchFirstObj({ 'id': enquiry_id }, this.tableConstants.C2C_B2B_ENQUIRES),
                currentYear = this.DateTimeUtil.getCurrentYear(),
                nextYear = this.DateTimeUtil.getNextYear();
            if (!fetchEnquiry) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_B2BENQUIRY_ID')
            }
            const fetchCategory = await this.b2bEnquiryModel.fetchFirstObj({ 'id': fetchEnquiry.B2B_category_id }, this.tableConstants.C2C_MASTER_DATA);
            replyData.enquiry_id = enquiry_id;


            /** Code for email  */
            const mailOptions = {
                from: process.env.SMTP_FROM_MAIL, // Sender address 
                to: fetchEnquiry.email, // Receiver email
                subject: 'Support revert - ' + process.env.APP_NAME,
                template: 'replyenquiry', // The name of the template file i.e replyenquiry.handlebars
                context: {
                    description: reply,
                    category: fetchCategory.value_name,
                    email: fetchEnquiry.email,
                    admin_base_url: process.env.ASSETS_URL_BASE,
                    app_name: process.env.APP_NAME,
                    currentYear: currentYear,
                    nextYear: nextYear
                }
            };

            /** Send email code  */
            return this.Email.sendEmail(mailOptions).then(async (emailReturn) => {

                if (emailReturn.status) {

                    const saveReply = await this.b2bEnquiryModel.createObj(replyData, this.tableConstants.C2C_REPLIES)

                    if (saveReply) {
                        return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS')
                    }

                } else {
                    return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'EMAIL_SEND_FAIL')

                }
            })

        } catch (error) {
            this.logger.error(error); // error case 
            return error;
        }
    }
}

module.exports = b2bEnquiryService;