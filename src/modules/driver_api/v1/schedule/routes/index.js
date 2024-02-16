import { Router } from "express";
import { scheduleValidation } from "../validators/scheduleValidation";


// create object for schedule controller routes
const schedule = new Router();

// Import the container
const container = require('~/dependency'),
    scheduleController = container.resolve("scheduleController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

/*
 * create routes for save driver schedule method in scheduleController
*/
schedule.post("/save-schedule", checkApiHeaders, jwtVerifyToken, scheduleValidation, (req, res, next) => {scheduleController.saveSchedule(req, res, next); });

/*
 * create routes for get driver schedule list method in scheduleController
*/
schedule.get("/schedule-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => {scheduleController.getScheduleList(req, res, next); });

export {schedule};
