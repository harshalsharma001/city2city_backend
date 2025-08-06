import { StatusCodes } from "http-status-codes";

class PaymentService {
    constructor({ logger, commonHelpers, PaymentModel, tableConstants, StripeLib, commonConstants, DateTimeUtil }) {
        this.logger = logger;
        this.commonHelpers = commonHelpers;
        this.PaymentModel = PaymentModel;
        this.tableConstants = tableConstants;
        this.StripeLib = StripeLib;
        this.commonConstants = commonConstants;
        this.DateTimeUtil = DateTimeUtil;
    }

 
    // create connected account
    async createConnectedAccount(requestUser, requestData) {
        try {
            // fetch customer details
            const condition = { "id": requestUser.user_id };
            const fetchColumn = ["email, stripe_connected_id"];

            
            const userDetails = await this.PaymentModel.fetchObjWithSingleRecord(condition, fetchColumn, this.tableConstants.C2C_USERS);
            
            let custStripeAccountId = userDetails?.stripe_connected_id;
            if (!custStripeAccountId) {
                // create customer stripe account
                const stripeResponse = await this.StripeLib.createConnectedAccount(userDetails.email);
                custStripeAccountId = stripeResponse.id;

                // update in users table
                await this.PaymentModel.updateObj({ "stripe_connected_id": custStripeAccountId }, condition, this.tableConstants.C2C_USERS);
            }

            const return_url = requestData.return_url ?? `${process.env.ASSETS_URL_BASE}/driver-api/v1/return/${custStripeAccountId}`;
            const refresh_url = requestData.refresh_url ?? `${process.env.ASSETS_URL_BASE}/driver-api/v1/refresh/${custStripeAccountId}`;


            // create link to connect account
            const stripeResponse = await this.StripeLib.createAccountLink(custStripeAccountId,return_url,refresh_url);
            if (!stripeResponse.url) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_CREATE_ACCOUNT_LINK');
            }

            const response = { "url": stripeResponse.url };
            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);

        } catch (error) {
            this.logger.error('Error in createConnectedAccount:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    

    // function to make payout status enable
    async updatePayoutStatus(accountId, payout){
        try {
            const whereAccount = { "stripe_connected_id": accountId };
            const userDetails = await this.PaymentModel.fetchObjWithSingleRecord(whereAccount, ["stripe_connected_id", "is_payout_enable"], this.tableConstants.C2C_USERS);
            
            if (userDetails.stripe_connected_id) {
                const accountPayout = Number(payout);
                if (userDetails.isPayoutEnable != accountPayout) {
                    const updateData = { "is_payout_enable": accountPayout };
                    
                    const result = await this.PaymentModel.updateObj(updateData, whereAccount, this.tableConstants.C2C_USERS);
                    if (!result) {
                        return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'PAYOUT_UPDATION_FAILED');
                    }
                }
                
                return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS');
            }
        } catch (error) {
            this.logger.error('Error to update payout status:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // function to check is payout status enabled for website
    async payoutEnableForWebSite(requestUser) {
        try {

            const condition = { id: requestUser.user_id };
            const fetchColumn = ["stripe_connected_id"];

            const userDetails = await this.PaymentModel.fetchObjWithSingleRecord(condition, fetchColumn, this.tableConstants.C2C_USERS);

            if (!userDetails?.stripe_connected_id) {
                return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'STRIPE_ACCOUNT_NOT_LINKED');
            }

            const accountId = userDetails.stripe_connected_id;
            const accountDetails = await this.StripeLib.retrieveAccountDetails(accountId);

            if (!accountDetails) {
                return this.commonHelpers.prepareResponse(StatusCodes.NOT_FOUND,'STRIPE_ACCOUNT_DETAILS_NOT_FOUND');
            }

            const payoutsEnabled = !!accountDetails.payouts_enabled;
            await this.updatePayoutStatus(accountId, payoutsEnabled);

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', { payouts_enabled: payoutsEnabled });

        } catch (error) {
            this.logger.error('Error updating payout via return_url:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

    // function to check is payout status enabled --return url
    async payoutEnable(requestData) {
        try { 
            const accountId = requestData.accountId;
            // Fetch Account Details
            const accountDetails = await this.StripeLib.retrieveAccountDetails(accountId);            
            return await this.updatePayoutStatus(accountId, accountDetails.data.payouts_enabled);
        } catch (error) {
            this.logger.error('Error to update payout via return_url:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

   

    // function to check is payout status enabled --webhook
    async payoutEnableFromWebhook(req) {
        try {
            // Capture the raw payload and signature
            const payload = req.rawBody, // Raw body as Buffer
                sig = req.headers['stripe-signature'];
            // Fetch Account Details
            const accountDetails = await this.StripeLib.verifyWebhookReq(payload, sig);
            if (accountDetails.data.accountId) {
                const accountId = accountDetails.data.accountId;
                let payoutStatus;
                if (accountDetails.data.payouts_enabled) {
                    payoutStatus = accountDetails.data.payouts_enabled;
                } else {
                    const retrieveAccountDetails = await this.StripeLib.retrieveAccountDetails(accountId);
                    payoutStatus = retrieveAccountDetails.data.payouts_enabled;
                }

                return await this.updatePayoutStatus(accountId, payoutStatus);
            } 
        }catch(error) {
            this.logger.error('Error to update payout via webhook:', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }





    // retrieve connected account
    async connectedAccountDetails(requestUser) {
        try {
            
            // fetch customer details
            const condition = { "id": requestUser.user_id };
            const fetchColumn = ["email, stripe_connected_id"];
            
            const userDetails = await this.PaymentModel.fetchObjWithSingleRecord(condition, fetchColumn, this.tableConstants.C2C_USERS);
            
            const response = {};
                if (!userDetails?.stripe_connected_id) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'NO_CONNECTED_ACCOUNT')
                }
            
                const stripeResponse = await this.StripeLib.retrieveAccountDetails(userDetails.stripe_connected_id);
                if (!stripeResponse.status) {
                    return this.commonHelpers.prepareResponse(StatusCodes.BAD_REQUEST, 'FAILED_TO_RETRIVE_ACCOUNT');
                }
                
                response.account = {
                    payouts_enabled: stripeResponse?.data.payouts_enabled,
                    external_accounts: stripeResponse?.data.external_accounts.data
                };
          

            return this.commonHelpers.prepareResponse(StatusCodes.OK, 'SUCCESS', response);
        } catch (error) {
            this.logger.error('Error to retrieve connected account details: ', error);
            return this.commonHelpers.prepareResponse(StatusCodes.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
        }
    }

  

   
    
}
module.exports = PaymentService;