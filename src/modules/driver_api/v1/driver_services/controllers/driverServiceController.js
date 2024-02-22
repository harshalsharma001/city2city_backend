class driverServiceController {

    constructor({driverService, responseHandler}) {
        this.driverService = driverService;
        this.responseHandler = responseHandler;
    }

    // save service data controller
    async saveServiceData(req, res, next) {
        const returnData = await this.driverService.saveServiceData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get service data controller
    async driverServiceList(req, res, next) {
        const returnData = await this.driverService.driverServiceList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = driverServiceController;