class paymentApiController {

    constructor({ paymentApiService, responseHandler }) {

        this.paymentApiService = paymentApiService;
        this.responseHandler = responseHandler;
    }

    /** Create payment intent api  */
    async createPaymentIntent(req, res, next) {
        const returnData = await this.paymentApiService.createPaymentIntent(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = paymentApiController;