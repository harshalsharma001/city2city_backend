class authApiController {
    

    constructor({ authApiService, responseHandler }) {

        this.authApiService = authApiService;
        this.responseHandler = responseHandler
    }

        // Signup controller
        async signup(req, res, next) {
            const returnData = await this.authApiService.signup(req);
            await this.responseHandler.handleServiceResponse(req, res, returnData);
        }
    }

module.exports = authApiController;