class jobController {

    constructor({ jobAdminService, responseHandler, commonJobService }) {
        this.jobAdminService = jobAdminService;
        this.responseHandler = responseHandler;
        this.commonJobService = commonJobService;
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

    //Driver quotation list controller
    async driverList(req, res, next) {
        const returnData = await this.commonJobService.driverList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create job api  */
    async createJob(req, res, next) {
        const returnData = await this.commonJobService.createJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    //Assign driver list controller
    async assignDriverList(req, res, next) {
        const returnData = await this.jobAdminService.assignDriverList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create assign job api  */
    async assignJob(req, res, next) {
        const returnData = await this.jobAdminService.assignJob(req.params, req.body, req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create cancel job api  */
    async cancelJob(req, res, next) {
        const returnData = await this.jobAdminService.cancelJob(req.params, req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create remove assigned user api  */
    async removeAssignedUser(req, res, next) {
        const returnData = await this.jobAdminService.removeAssignedUser(req.params, req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create update job amount api  */
    async updateJobAmount(req, res, next) {
        const returnData = await this.jobAdminService.updateJobAmount(req.params, req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create payment release api  */
    async paymentRelease(req, res, next) {
        const returnData = await this.jobAdminService.paymentRelease(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create unassign job api  */
    async unassignJob(req, res, next) {
        const returnData = await this.jobAdminService.unassignJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create refund job amount api  */
    async refundJobAmount(req, res, next) {
        const returnData = await this.jobAdminService.refundJobAmount(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create reschedule job api  */
    async rescheduleJob(req, res, next) {
        const returnData = await this.jobAdminService.rescheduleJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create driver shuffling list api  */
    async driverShufflingList(req, res, next) {
        const returnData = await this.jobAdminService.driverShufflingList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Create driver shuffling process api  */
    async driverShufflingProcess(req, res, next) {
        const returnData = await this.jobAdminService.driverShufflingProcess(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }


}

module.exports = jobController;