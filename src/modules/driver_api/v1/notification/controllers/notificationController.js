class notificationController {
    constructor({ responseHandler, notificationService }) {

        this.responseHandler = responseHandler;
        this.notificationService = notificationService;
    }

    //Save support info controller
    async notificationList(req, res, next) {
        const returnData = await this.notificationService.notificationList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    //Read notification controller
    async readNotification(req, res, next) {
        const returnData = await this.notificationService.readNotification(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    //Clear all notification controller
    async clearAllNotification(req, res, next) {
        const returnData = await this.notificationService.clearAllNotification(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

}

module.exports = notificationController;