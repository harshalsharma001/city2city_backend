import { Router } from "express"

// create object for notification controller routes
const notification = new Router();

// Import the container
const container = require('~/dependency'),
    driverNotificationController = container.resolve("driverNotificationController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save support  method in driverNotificationController
notification.get("/notification-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { driverNotificationController.notificationList(req, res, next); });

// Create routes for read notification method in driverNotificationController
notification.get("/read-notification", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { driverNotificationController.readNotification(req, res, next); });

export { notification };