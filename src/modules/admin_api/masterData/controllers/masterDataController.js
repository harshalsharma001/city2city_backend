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

    // Vehicle type list controller
    async vehicleTypeList(req, res, next) {
        const returnData = await this.masterDataService.vehicleTypeList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Delete vehicle type controller
    async deleteVehicleType(req, res, next) {
        const returnData = await this.masterDataService.deleteVehicleType(req.user, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // changeStatus controller
    async changeVehicleStatus(req, res, next) {
        const returnData = await this.masterDataService.changeVehicleStatus(req.body, req.user, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = masterDataController;