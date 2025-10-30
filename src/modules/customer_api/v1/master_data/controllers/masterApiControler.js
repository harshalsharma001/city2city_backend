class masterApiController {

    constructor({ masterApiCommonService, responseHandler }) {
        this.responseHandler = responseHandler,
        this.masterApiCommonService = masterApiCommonService;

    }

    // vehicle List 
    async vehicleInfoList(req, res, next) {
        const returnData = await this.masterApiCommonService.vehicleInfoList(req.query, req.headers); 
        // response 
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }



      // categories List 
    async categoriesList(req, res, next) {
        const returnData = await this.masterApiCommonService.categoriesList(req, req.headers); 
        // response 
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    
    // Master List controller
    async masterList(req, res, next) {
        const returnData = await this.masterApiCommonService.masterDataList(req.query, req.headers);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // page List controller
    async fetchCommission(req, res, next) {
        const returnData = await this.masterApiCommonService.fetchCommission(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // tutorial List controller
    async tutorialList(req, res, next) {
        const returnData = await this.masterApiCommonService.tutorialList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
    
    // Faq List controller
    async faqList(req, res, next) {
        const returnData = await this.masterApiCommonService.faqList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Faq List controller
    async getVehicleInfo(req, res, next) {
        const returnData = await this.masterApiCommonService.getVehicleInfo(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = masterApiController;