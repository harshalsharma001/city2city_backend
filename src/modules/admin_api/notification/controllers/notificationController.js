class notificationController {
    constructor({ responseHandler, notificationService }) {

        this.responseHandler = responseHandler;
        this.notificationService = notificationService;
    }

    //Notification list controller
    async notificationList(req, res, next) {
        const returnData = await this.notificationService.notificationList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    //Read notification controller
    async readNotification(req, res, next) {
        const returnData = await this.notificationService.readNotification(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

}

module.exports = notificationController;