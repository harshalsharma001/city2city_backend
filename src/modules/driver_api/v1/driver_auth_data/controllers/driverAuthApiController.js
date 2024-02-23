class driverAuthApiController {


    constructor({ driverAuthApiService, responseHandler, deleteUserService, logoutUserService, profileService, userLocationService }) {

        this.driverAuthApiService = driverAuthApiService;
        this.deleteUserService = deleteUserService;
        this.logoutUserService = logoutUserService;
        this.profileService = profileService;
        this.responseHandler = responseHandler;
        this.userLocationService = userLocationService;
    }

    /** Signup controller */
    async driverSignup(req, res, next) {
        const returnData = await this.driverAuthApiService.driverSignup(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /**  Login controller */
    async driverLogin(req, res, next) {
        const returnData = await this.driverAuthApiService.driverLogin(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Forgot password controller */
    async driverForgotPassword(req, res, next) {
        const returnData = await this.driverAuthApiService.driverForgotPassword(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    /** Update password controller */
    async driverUpdatePassword(req, res, next) {
        const returnData = await this.driverAuthApiService.driverUpdatePassword(req);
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
        const returnData = await this.profileService.changePassword(req.body,req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

     // save location data controller
    async saveLocationData(req, res, next) {
        const returnData = await this.userLocationService.saveLocationData(req.body,req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = driverAuthApiController;