class jobController {


    constructor({ jobService, responseHandler }) {

        this.jobService = jobService;
        this.responseHandler = responseHandler
    }

    // job list controller
    async jobList(req, res, next) {
        const returnData = await this.jobService.jobList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // job detail controller
    async jobDetail(req, res, next) {
        const returnData = await this.jobService.jobDetail(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // job request accept/reject controller
    async changeRequestStatus(req, res, next) {
        const returnData = await this.jobService.changeRequestStatus(req.params, req.user, req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Track job status controller
    async trackJobStatus(req, res, next) {
        const returnData = await this.jobService.trackJobStatus(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Request for payout controller
    async requestForPayout(req, res, next) {
        const returnData = await this.jobService.requestForPayout(req.params, req.user, req.body);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Get monthly jobs date list controller
    async monthlyJobsDate(req, res, next) {
        const returnData = await this.jobService.monthlyJobsDate(req.query, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // Cancel job controller
    async cancelJob(req, res, next) {
        const returnData = await this.jobService.cancelJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = jobController; // export module 
