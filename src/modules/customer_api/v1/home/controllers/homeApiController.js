class homeApiController {

    constructor({ homeApiService, responseHandler, masterApiCommonService }) {
        this.homeApiService = homeApiService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;
    }
    
     // Category List controller
     async ratingList(req, res, next) {
        const returnData = await this.masterApiCommonService.ratingList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = homeApiController;