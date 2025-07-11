class cronController {

    constructor({cronService, responseHandler}) {
        this.cronService = cronService;
        this.responseHandler = responseHandler;
    }

    // save service data controller
    async automaticCancelJobRequest(req, res, next) {
        const returnData = await this.cronService.automaticCancelJobRequest();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // save service data controller
    async sendJobStartReminder(req, res, next) {
        const returnData = await this.cronService.sendJobStartReminder();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

     // save service data controller
    async checkProfile(req, res, next) {
        const returnData = await this.cronService.checkProfile();
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = cronController;