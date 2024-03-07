class driverController {

    constructor({ driverService, responseHandler }) {
        this.driverService = driverService;
        this.responseHandler = responseHandler;
    }

    //Driver List controller
    async driverList(req, res, next) {
        const returnData = await this.driverService.driverList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Driver detail controller
    async driverDetails(req, res, next) {
        const returnData = await this.driverService.driverDetails(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = driverController;