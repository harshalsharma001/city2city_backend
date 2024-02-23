class notificationController {

    constructor({notificationService, responseHandler}) {
        this.notificationService = notificationService;
        this.responseHandler = responseHandler;
    }

    // change notifiaction status
    async changeNotificationStatus(req, res, next) {
        const returnData = await this.notificationService.changeNotificationStatus(req.body, req.user);
        await this.responseHandler.handleServiceResponse(req, res, returnData);
    }
}

module.exports = notificationController;