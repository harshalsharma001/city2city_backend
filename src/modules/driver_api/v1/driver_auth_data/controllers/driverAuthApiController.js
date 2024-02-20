class driverAuthApiController {


    constructor({ driverAuthApiService, responseHandler, deleteUserService }) {

        this.driverAuthApiService = driverAuthApiService;
        this.deleteUserService = deleteUserService;
        this.responseHandler = responseHandler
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

}

module.exports = driverAuthApiController;