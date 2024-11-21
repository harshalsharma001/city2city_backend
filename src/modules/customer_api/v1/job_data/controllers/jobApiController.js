class jobApiController {


    constructor({ jobApiService, responseHandler, commonJobService }) {

        this.jobApiService = jobApiService;
        this.responseHandler = responseHandler;
        this.commonJobService = commonJobService;
    }


    /** Create job api  */
    async createJob(req, res, next) {
        const returnData = await this.commonJobService.createJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Driver List api  */
    async driverList(req, res, next) {
        const returnData = await this.commonJobService.driverList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Save job api  */
    async saveJob(req, res, next) {
        const returnData = await this.jobApiService.saveJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** job list api  */
    async jobList(req, res, next) {
        const returnData = await this.jobApiService.jobList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** job detail api  */
    async jobDetail(req, res, next) {
        const returnData = await this.jobApiService.jobDetail(req.params, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Save b2b enquiry api  */
    async saveB2bEnquiry(req, res, next) {
        const returnData = await this.jobApiService.saveB2bEnquiry(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** payment summary api  */
    async paymentSummary(req, res, next) {
        const returnData = await this.jobApiService.paymentSummary(req.query, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Track job api  */
    async trackJob(req, res, next) {
        const returnData = await this.jobApiService.trackJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Give review rating api  */
    async giveReviewRating(req, res, next) {
        const returnData = await this.jobApiService.giveReviewRating(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** coupon list api  */
    async couponList(req, res, next) {
        const returnData = await this.jobApiService.couponList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** cancel job api  */
    async cancelJob(req, res, next) {
        const returnData = await this.jobApiService.cancelJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Driver last location api  */
    async driverLastLocation(req, res, next) {
        const returnData = await this.jobApiService.driverLastLocation(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    /** Check coupon valid or not  */
    async checkCoupon(req, res, next) {
        const returnData = await this.jobApiService.checkCoupon(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = jobApiController;