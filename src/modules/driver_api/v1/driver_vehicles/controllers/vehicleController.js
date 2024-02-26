class vehicleController {

    constructor({vehicleService, responseHandler}) {
        this.vehicleService = vehicleService;
        this.responseHandler = responseHandler;
    }

    // save vehicle data controller
    async saveVehicleData(req, res, next) {
        const returnData = await this.vehicleService.saveVehicleData(req.body, req.files, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get service data controller
    async getVehicleList(req, res, next) {
        const returnData = await this.vehicleService.getVehicleList(req.user, req.query);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // delete vehicle data controller
    async deleteVehicle(req, res, next) {
    const returnData = await this.vehicleService.deleteVehicle(req.user, req.params);
    await this.responseHandler.handleServiceResponse(req, res, returnData);
}
}

module.exports = vehicleController;