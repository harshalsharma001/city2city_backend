class masterDataController {

    constructor({ masterDataService, responseHandler }) {
        this.masterDataService = masterDataService;
        this.responseHandler = responseHandler
    }

    // Master List controller
    async masterList(req, res, next) {
        const returnData = await this.masterDataService.masterDataList(req.query, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Save vehicle type controller
    async saveVehicleType(req, res, next) {
        const returnData = await this.masterDataService.saveVehicleType(req.body, req.user, req.files);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = masterDataController;