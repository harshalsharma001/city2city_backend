class jobApiController {


    constructor({ jobApiService, responseHandler }) {

        this.jobApiService = jobApiService;
        this.responseHandler = responseHandler
    }

  
    /** Create job api  */
    async createJob(req, res, next) {
        const returnData = await this.jobApiService.createJob(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

        /** Driver List api  */
        async driverList(req, res, next) {
            const returnData = await this.jobApiService.driverList(req);
            // await this.responseHandler.handleServiceResponse(req, res, returnData);
        }
    



  
}

module.exports = jobApiController;