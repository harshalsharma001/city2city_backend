
class authApiController {


    constructor({ authApiService, responseHandler, deleteUserService, logoutUserService, profileService, userLocationService }) {

        this.authApiService = authApiService;
        this.responseHandler = responseHandler
        this.deleteUserService = deleteUserService;
        this.logoutUserService = logoutUserService;
        this.profileService = profileService;
        this.userLocationService = userLocationService;
    }

    // Signup controller
    async signup(req, res, next) {
        const returnData = await this.authApiService.signup(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // Login controller
    async login(req, res, next) {
        const returnData = await this.authApiService.login(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // Forgot password controller
    async forgotPassword(req, res, next) {
        const returnData = await this.authApiService.forgotPassword(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Update password controller
    async updatePassword(req, res, next) {
        const returnData = await this.authApiService.updatePassword(req);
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
        const returnData = await this.profileService.updateProfile(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get profile controller
    async getProfile(req, res, next) {
        const returnData = await this.profileService.getProfile(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // change password controller
    async changePassword(req, res, next) {
        const returnData = await this.profileService.changePassword(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save location data controller
    async saveLocationData(req, res, next) {
        const returnData = await this.userLocationService.saveLocationData(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = authApiController;