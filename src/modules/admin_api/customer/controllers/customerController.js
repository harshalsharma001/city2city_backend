class customerController {

    constructor({ customerService, responseHandler }) {
        this.customerService = customerService;
        this.responseHandler = responseHandler;
    }

    //Customer List controller
    async customerList(req, res, next) {
        const returnData = await this.customerService.customerList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Customer details controller
    async customerDetails(req, res, next) {
        const returnData = await this.customerService.customerDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


}

module.exports = customerController;