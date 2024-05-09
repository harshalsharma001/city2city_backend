class supportController {

    constructor({ supportService, responseHandler, masterApiCommonService }) {
        this.supportService = supportService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;
    }
    
    //Service Charge data controller
    async supportList(req, res, next) {
        const returnData = await this.supportService.supportList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

     // category support list data controller
    
     async supportCategoryList(req, res, next) {
        const returnData = await this.masterApiCommonService.supportCategoryList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = supportController;