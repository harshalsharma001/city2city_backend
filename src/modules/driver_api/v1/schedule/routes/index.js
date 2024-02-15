import { Router } from "express";

// create object for schedule controller routes
const schedule = new Router();

// Import the container
const container = require('~/dependency'),
    scheduleController = container.resolve("scheduleController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

/*
 * create routes for save driver availability method in scheduleController
*/
schedule.post("/save-schedule", checkApiHeaders, jwtVerifyToken, (req, res, next) => {scheduleController.saveSchedule(req, res, next); });

export {schedule};
