class settingController {

    constructor({ settingService, responseHandler, masterApiCommonService }) {
        this.settingService = settingService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;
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
   
    //Update rating controller
    async updateRating(req, res, next) {
        const returnData = await this.settingService.updateRating(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Get dashboard data controller
    async dashboardData(req, res, next) {
        const returnData = await this.settingService.dashboardData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Category List controller
    async ratingList(req, res, next) {
        const returnData = await this.masterApiCommonService.ratingList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // // Fetch commission controller
    // async fetchCommission(req, res, next){
    //     const returnData = await this.settingService.fetchCommission(req);
    //     await this.responseHandler.handleServiceResponse(req, res, returnData);
    // }
    
    // Fetch commission controller
    async updateCommission(req, res, next){
        const returnData = await this.settingService.updateCommission(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Category List controller
    async fetchCommission(req, res, next) {
        const returnData = await this.masterApiCommonService.fetchCommission(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

     // category support list data controller
    
     async supportCategoryList(req, res, next) {
        const returnData = await this.masterApiCommonService.supportCategoryList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = settingController;