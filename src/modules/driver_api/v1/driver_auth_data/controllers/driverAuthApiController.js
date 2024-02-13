class driverAuthApiController {


    constructor({ driverAuthApiService, responseHandler }) {

        this.driverAuthApiService = driverAuthApiService;
        this.responseHandler = responseHandler
    }

    // Signup controller
    async driverSignup(req, res, next) {
        const returnData = await this.driverAuthApiService.driverSignup(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // Login controller
    async login(req, res, next) {
        const returnData = await this.driverAuthApiService.login(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Forgot password controller
    async forgotPassword(req, res, next) {
        const returnData = await this.driverAuthApiService.forgotPassword(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


    // Update password controller
    async updatePassword(req, res, next) {
        const returnData = await this.driverAuthApiService.updatePassword(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = driverAuthApiController;