import { Router } from "express"

// create object for cron controller routes
const cron = new Router();

// Import the container
const container = require('~/dependency'),
    cronController = container.resolve("cronController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for can job request status
cron.put("/cron-cancle-status", (req, res, next) => { cronController.automaticCancelJobRequest(req, res, next); });

// Create routes for can job request status
cron.put("/cron-send-job-reminder", jwtVerifyToken, (req, res, next) => { cronController.sendJobStartReminder(req, res, next); });

cron.put("/cron-send-incomplete-profile", jwtVerifyToken, (req, res, next) => { cronController.checkProfile(req, res, next); });


export { cron };