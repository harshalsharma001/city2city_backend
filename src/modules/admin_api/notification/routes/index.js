import { Router } from "express"
import { broadcastNotificationValidator } from "../validators/broadcastNotificationValidator";

// create object for notification controller routes
const notification = new Router();

// Import the container
const container = require('~/dependency'),
    adminNotificationController = container.resolve("adminNotificationController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for notification list method in adminNotificationController
notification.get("/notification-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { adminNotificationController.notificationList(req, res, next); });

// Create routes for read notification method in adminNotificationController
notification.get("/read-notification", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { adminNotificationController.readNotification(req, res, next); });

notification.get("/broadcast-user-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => { adminNotificationController.broadcastUserList(req, res, next); });

notification.post("/send-broadcast-notification", checkApiHeaders, jwtVerifyToken, broadcastNotificationValidator, (req, res, next) => { adminNotificationController.broadcastNotification(req, res, next); });

// Create routes for read notification method in adminNotificationController
notification.delete("/clear-all-notification", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { adminNotificationController.clearAllNotification(req, res, next); });

notification.get("/broadcast-notification-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => { adminNotificationController.broadcastNotificationList(req, res, next); });

notification.delete("/broadcast-notification/:id", checkApiHeaders, jwtVerifyToken, (req, res, next) => { adminNotificationController.deleteBroadcastNotification(req, res, next); });

export { notification };