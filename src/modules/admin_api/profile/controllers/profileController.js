class profileController {

    constructor({ adminProfileService, responseHandler, masterApiCommonService }) {
        this.profileService = adminProfileService;
        this.responseHandler = responseHandler;
        this.masterApiCommonService = masterApiCommonService;
    }
    
    //Fetch profile data controller
    async fetchProfileData(req, res, next) {
        const returnData = await this.profileService.fetchProfileData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
    
    //Fetch profile data controller
    async changePassword(req, res, next) {
        const returnData = await this.profileService.changePassword(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
   
    //Update profile data controller
    async updateProfile(req, res, next) {
        const returnData = await this.profileService.updateProfile(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Category List controller
    // async fetchCommission(req, res, next) {
    //     const returnData = await this.masterApiCommonService.fetchCommission(req);
    //     await this.responseHandler.handleServiceResponse(req, res, returnData);
    // }
}

module.exports = profileController;