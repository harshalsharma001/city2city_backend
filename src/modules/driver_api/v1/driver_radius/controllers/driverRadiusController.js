class driverRadiusController {

    constructor({driverRadiusService, responseHandler}) {
        this.driverRadiusService = driverRadiusService;
        this.responseHandler = responseHandler;
    }

    // save driver radius data controller
    async saveRadiusData(req, res, next) {
        const returnData = await this.driverRadiusService.saveRadiusData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get driver redius data controller
    async driverRadiusList(req, res, next) {
        const returnData = await this.driverRadiusService.driverRadiusList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = driverRadiusController;