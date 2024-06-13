class profileController {
    constructor({ customerProfileService, responseHandler, notificationService, deleteUserService, logoutUserService, profileService, userLocationService, masterApiCommonService }) {
        this.customerProfileService = customerProfileService;
        this.responseHandler = responseHandler;
        this.notificationService = notificationService;
        this.deleteUserService = deleteUserService;
        this.logoutUserService = logoutUserService;
        this.profileService = profileService;
        this.userLocationService = userLocationService;
        this.masterApiCommonService = masterApiCommonService;
    }

    //Save support info controller
    async saveSupportData(req, res, next) {
        const returnData = await this.customerProfileService.saveSupportData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    // change notifiaction status
    async changeNotificationStatus(req, res, next) {
        const returnData = await this.notificationService.changeNotificationStatus(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // delete account controller
    async deleteAccount(req, res, next) {
        const returnData = await this.deleteUserService.deleteAccount(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // logout account controller
    async logoutAccount(req, res, next) {
        const returnData = await this.logoutUserService.logoutAccount(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // update profile controller
    async updateProfile(req, res, next) {
        const returnData = await this.profileService.updateProfile(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get profile controller
    async getProfile(req, res, next) {
        const returnData = await this.profileService.getProfile(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // change password controller
    async changePassword(req, res, next) {
        const returnData = await this.profileService.changePassword(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save location data controller
    async saveLocationData(req, res, next) {
        const returnData = await this.userLocationService.saveLocationData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

     // category support list data controller
    
     async supportCategoryList(req, res, next) {
        const returnData = await this.masterApiCommonService.supportCategoryList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = profileController;