class scheduleController {

    constructor({scheduleService, responseHandler}) {
        this.scheduleService = scheduleService;
        this.responseHandler = responseHandler;
    }

    // save schedule data controller
    async saveSchedule(req, res, next) {
        const returnData = await this.scheduleService.saveSchedule(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }

    // get schedule data controller
    async getScheduleList(req, res, next) {
        const returnData = await this.scheduleService.getScheduleList(req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = scheduleController;
