import { Router } from "express"

// create object for notification controller routes
const notification = new Router();

// Import the container
const container = require('~/dependency'),
    adminNotificationController = container.resolve("adminNotificationController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for notification list method in adminNotificationController
notification.get("/notification-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => { adminNotificationController.notificationList(req, res, next); });

// Create routes for read notification method in adminNotificationController
notification.get("/read-notification", checkApiHeaders, jwtVerifyToken, (req, res, next) => { adminNotificationController.readNotification(req, res, next); });

notification.get("/broadcast-user-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => {adminNotificationController.broadcastUserList(req, res, next); });

notification.post("/send-broadcast-notification", checkApiHeaders, jwtVerifyToken, (req, res, next) => {adminNotificationController.broadcastNotification(req, res, next); });

export { notification };