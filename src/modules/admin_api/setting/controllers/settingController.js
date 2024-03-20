class settingController {

    constructor({ settingService, responseHandler }) {
        this.settingService = settingService;
        this.responseHandler = responseHandler;
    }

    //Service Charge data controller
    async serviceChargeData(req, res, next) {
        const returnData = await this.settingService.serviceChargeData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Update Service Charge data controller
    async updateServiceChargeData(req, res, next) {
        const returnData = await this.settingService.updateServiceChargeData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Get dashboard data controller
    async dashboardData(req, res, next) {
        const returnData = await this.settingService.dashboardData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = settingController;