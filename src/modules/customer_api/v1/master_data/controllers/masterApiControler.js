class masterApiController {

    constructor({ masterApiService, responseHandler }) {
        this.masterApiService = masterApiService;
        this.responseHandler = responseHandler
    }

    // vehicle List 
    async vehicleInfoList(req, res, next) {
        const returnData = await this.masterApiService.vehicleInfoList(req.query, req.headers); 
        // response 
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }



      // categories List 
    async categoriesList(req, res, next) {
        const returnData = await this.masterApiService.categoriesList(req, req.headers); 
        // response 
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    
    // Master List controller
    async masterList(req, res, next) {
        const returnData = await this.masterApiService.masterDataList(req.query, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = masterApiController;