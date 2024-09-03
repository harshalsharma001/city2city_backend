class profileController {

    constructor({ driverProfileService, notificationService, responseHandler, deleteUserService, logoutUserService, profileService, userLocationService, masterApiCommonService }) {
        this.driverProfileService = driverProfileService;
        this.notificationService = notificationService;
        this.responseHandler = responseHandler;
        this.deleteUserService = deleteUserService;
        this.logoutUserService = logoutUserService;
        this.profileService = profileService;
        this.userLocationService = userLocationService;
        this.masterApiCommonService = masterApiCommonService;
    }

    // save document data controller
    async saveDocument(req, res, next) {
        const returnData = await this.driverProfileService.saveDocument(req.body, req.files, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get document data controller
    async getDocumentList(req, res, next) {
        const returnData = await this.driverProfileService.getDocumentList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save driver radius data controller
    async saveRadiusData(req, res, next) {
        const returnData = await this.driverProfileService.saveRadiusData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get driver redius data controller
    async driverRadiusList(req, res, next) {
        const returnData = await this.driverProfileService.driverRadiusList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save service data controller
    async saveServiceData(req, res, next) {
        const returnData = await this.driverProfileService.saveServiceData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get service data controller
    async driverServiceList(req, res, next) {
        const returnData = await this.driverProfileService.driverServiceList(req.user, req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save vehicle data controller
    async saveVehicleData(req, res, next) {
        const returnData = await this.driverProfileService.saveVehicleData(req.body, req.files, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get service data controller
    async getVehicleList(req, res, next) {
        const returnData = await this.driverProfileService.getVehicleList(req.user, req.query);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // delete vehicle data controller
    async deleteVehicle(req, res, next) {
        const returnData = await this.driverProfileService.deleteVehicle(req.user, req.params);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save price data controller
    async savePriceData(req, res, next) {
        const returnData = await this.driverProfileService.savePriceData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get price setting data controller
    async priceSettingList(req, res, next) {
        const returnData = await this.driverProfileService.priceSettingList(req.query, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save schedule data controller
    async saveSchedule(req, res, next) {
        const returnData = await this.driverProfileService.saveSchedule(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get schedule data controller
    async getScheduleList(req, res, next) {
        const returnData = await this.driverProfileService.getScheduleList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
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

    // save contact support data controller
    async saveContactSupportData(req, res, next) {
        const returnData = await this.driverProfileService.saveContactSupportData(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // category support list data controller

    async supportCategoryList(req, res, next) {
        const returnData = await this.masterApiCommonService.supportCategoryList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Vehicle detail controller
    async getVehicleDetail(req, res, next) {
        const returnData = await this.driverProfileService.getVehicleDetail(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Fetch bank info controller
    async fetchBankInfo(req, res, next) {
        const returnData = await this.driverProfileService.fetchBankInfo(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Updated bank info controller
    async updateBankInfo(req, res, next) {
        const returnData = await this.driverProfileService.updateBankInfo(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Updated driver service status controller
    async updateDriverServiceStatus(req, res, next) {
        const returnData = await this.driverProfileService.updateDriverServiceStatus(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}


module.exports = profileController;