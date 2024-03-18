class jobController {

    constructor({ jobAdminService, responseHandler }) {
        this.jobAdminService = jobAdminService;
        this.responseHandler = responseHandler;
    }

    //Job list controller
    async jobList(req, res, next) {
        const returnData = await this.jobAdminService.jobList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Job detail controller
    async jobDetail(req, res, next) {
        const returnData = await this.jobAdminService.jobDetail(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

}

module.exports = jobController;