import { Router } from "express"

// create object for notification controller routes
const notification = new Router();

// Import the container
const container = require('~/dependency'),
    customerNotificationController = container.resolve("customerNotificationController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save support  method in customerNotificationController
notification.get("/notification-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { customerNotificationController.notificationList(req, res, next); });

// Create routes for read notification method in customerNotificationController
notification.get("/read-notification", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { customerNotificationController.readNotification(req, res, next); });

// Create routes for read notification method in customerNotificationController
notification.delete("/clear-all-notification/:id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { customerNotificationController.clearAllNotification(req, res, next); });

export { notification };