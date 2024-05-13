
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

}

module.exports = authApiController;