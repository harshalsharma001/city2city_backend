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

    //Read notification controller
    async broadcastUserList(req, res, next) {
        const returnData = await this.notificationService.broadcastUserList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    //broadcast notification controller
    async broadcastNotification(req, res, next) {

        const returnData = await this.notificationService.broadcastNotification(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    //Clear All Notification controller
    async clearAllNotification(req, res, next) {

        const returnData = await this.notificationService.clearAllNotification(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    //broadcast Notification list controller
    async broadcastNotificationList(req, res, next) {

        const returnData = await this.notificationService.broadcastNotificationList(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

    //Delete broadcast Notification controller
    async deleteBroadcastNotification(req, res, next) {

        const returnData = await this.notificationService.deleteBroadcastNotification(req);
        await this.responseHandler.handleServiceResponse(req, res, returnData)
    }

}

module.exports = notificationController;