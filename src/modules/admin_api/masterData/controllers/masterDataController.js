class masterDataController {

    constructor({ masterDataService, responseHandler, masterApiCommonService }) {
        this.masterDataService = masterDataService;
        this.responseHandler = responseHandler
        this.masterApiCommonService = masterApiCommonService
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

    // save master data controller
    async saveMasterData(req, res, next) {
        const returnData = await this.masterDataService.saveMasterData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Get master data list controller
    async masterDataList(req, res, next) {
        const returnData = await this.masterApiCommonService.masterDataList(req.query, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Delete master data  controller
    async deleteMasterData(req, res, next) {
        const returnData = await this.masterDataService.deleteMasterData(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // changeStatus controller
    async changeMasterDataStatus(req, res, next) {
        const returnData = await this.masterDataService.changeMasterDataStatus(req.body, req.user, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // updated floor controller
    async updateFloor(req, res, next) {
        const returnData = await this.masterDataService.updateFloor(req.body, req.user, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


}

module.exports = masterDataController;