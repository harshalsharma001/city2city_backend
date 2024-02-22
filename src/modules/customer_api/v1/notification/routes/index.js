import { Router } from "express"
import { changeNotiStatusValidator } from "~/validators/v1/changeNotiStatusValidator";


// create object for notifiaction controller routes
const notification = new Router();

// Import the container
const container = require('~/dependency'),
    notificationController = container.resolve("notificationController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for change notification status service method in notifiactionController
notification.put("/change-notifiaction-status", checkApiHeaders, jwtVerifyToken, changeNotiStatusValidator, (req, res, next) => { notificationController.changeNotificationStatus(req, res, next); });



export { notification };