class priceSettingController {

    constructor({priceSettingService, responseHandler}) {
        this.priceSettingService = priceSettingService;
        this.responseHandler = responseHandler;
    }

    // save price data controller
    async savePriceData(req, res, next) {
        const returnData = await this.priceSettingService.savePriceData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = priceSettingController;