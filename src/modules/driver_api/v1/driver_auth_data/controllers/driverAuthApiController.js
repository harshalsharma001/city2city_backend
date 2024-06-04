class driverAuthApiController {


    constructor({ driverAuthApiService, responseHandler }) {

        this.driverAuthApiService = driverAuthApiService;
        this.responseHandler = responseHandler;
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

    /** Valid phone number & email check controller */
    async validPhoneNumberAndEmail(req, res, next) {
        const returnData = await this.driverAuthApiService.validPhoneNumberAndEmail(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = driverAuthApiController;