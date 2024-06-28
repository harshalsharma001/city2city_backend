class supportController {

    constructor({ supportService, responseHandler, masterApiCommonService }) {
        this.supportService = supportService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;
    }

    //Support list data controller
    async supportList(req, res, next) {
        const returnData = await this.supportService.supportList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Category support list data controller

    async supportCategoryList(req, res, next) {
        const returnData = await this.masterApiCommonService.supportCategoryList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Delete support data controller

    async deleteSupportData(req, res, next) {
        const returnData = await this.supportService.deleteSupportData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Reply support controller

    async replySupport(req, res, next) {
        const returnData = await this.supportService.replySupport(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = supportController;