class PaymentController {
    constructor({ paymentService, responseHandler, commonHelpers }) {
        this.paymentService = paymentService;
        this.responseHandler = responseHandler;
        this.commonHelpers = commonHelpers;
    }


    // add guide account
    async createConnectedAccount(req, res) {
        const returnData = await this.paymentService.createConnectedAccount(req.user, req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // payout enable from return url
    async payoutEnable(req, res) {
        const returnData = await this.paymentService.payoutEnable(req.params);
        const responseMessage = await this.commonHelpers.preparePayoutServiceResponse(returnData)
        res.send(responseMessage);
    }

      // payout enable from return url
    async payoutEnableForWebSite(req, res) {
        const returnData = await this.paymentService.payoutEnableForWebSite(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // payout enable from webhook
    async payoutEnableFromWebhook(req, res) {
        const returnData = await this.paymentService.payoutEnableFromWebhook(req);
        const responseMessage = await this.commonHelpers.preparePayoutServiceResponse(returnData);
        res.send(responseMessage);
    }


    // Get stripe connected account details
    async connectedAccountDetails(req, res) {
        const returnData = await this.paymentService.connectedAccountDetails(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

 
}

module.exports = PaymentController;