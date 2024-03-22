import { StatusCodes } from "http-status-codes";

class paymentApiService {
    constructor({ BaseModel, paymentApiModel, DateTimeUtil, passwordHash, logger, Email, StripeLib, JwtAuthSecurity, FileUpload, commonHelpers, commonConstants, folderConstants, tableConstants, masterApiCommonService }) {
        this.paymentApiModel = paymentApiModel;
        this.DateTimeUtil = DateTimeUtil;
        this.passwordHash = passwordHash;
        this.logger = logger;
        this.Email = Email;
        this.StripeLib = StripeLib;
        this.JwtAuthSecurity = JwtAuthSecurity;
        this.FileUpload = FileUpload;
        this.commonHelpers = commonHelpers;
        this.commonConstants = commonConstants;
        this.folderConstants = folderConstants;
        this.tableConstants = tableConstants;
        this.baseModel = BaseModel;
        this.masterApiCommonService = masterApiCommonService;

    }

    async createPaymentIntent(req) {
        try {

            let userId = req.user.user_id,
                jobId = this.commonHelpers.decrypt(req.body.job_id);

            const jobDetail = await this.paymentApiModel.fetchFirstObj({ 'id': jobId }, this.tableConstants.C2C_TEMP_JOBS);

            if (!jobDetail) {
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INVALID_JOB_ID');
            }

            let payment_summary = JSON.parse(jobDetail.payment_summary);

            const userDetails = await this.paymentApiModel.fetchFirstObj({ 'id': userId }, this.tableConstants.C2C_USERS);

            if (!userDetails.stripe_customer_id) {
                // create stripe customer id start
                await this.StripeLib.createCustomer(userDetails.email).then(
                    async (customer) => {
                        if (customer.id) {
                            const updateData = {
                                stripe_customer_id: customer.id,
                            };
                            await this.authApiModel.updateObj(updateData, { 'id': userId }, this.tableConstants.C2C_USERS);
                        }
                    }
                );
            }

            const currency = payment_summary[0].currency == undefined ? this.commonConstants.CURRENCY.CODE : payment_summary[0].currency,
                stripe_customer_id = userDetails.stripe_customer_id,
                payment_mode = payment_summary[0].payment_mode,
                totalAmount = (parseInt(payment_summary[0].total_amount)).toFixed(2);

            /** Preparing data for payment intent end*/
            let paymentResponse = await this.StripeLib.createIntent(totalAmount, currency, payment_mode, stripe_customer_id);

            if (paymentResponse.status == true) {
                // Set successfull response
                return await this.commonHelpers.prepareResponse(StatusCodes.OK, 'PAYMENT_INTENT_GENERATED',
                    {
                        'intent_id': paymentResponse.data.id,
                        'client_secret': paymentResponse.data.client_secret,
                        'status': paymentResponse.data.status
                    });
            } else if (paymentResponse.status == false) {
                // Fail Response
                return await this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'INTENT_CANT_BE_CREATED', { 'message': paymentResponse.data.raw.message });
            }
        } catch (error) {
            this.logger.error(error);
            return error;
        }
    }

}

module.exports = paymentApiService; // export module 