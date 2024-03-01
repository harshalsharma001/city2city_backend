import { Router } from "express";
import { createJobValidator } from "../validators/createJobValidator";
import { createdriverListValidator } from "../validators/createdriverListValidator";
import { saveJobValidation } from "../validators/saveJobValidation";

// create object for auth controller routes
const job = new Router();

// Import the container
const container = require('~/dependency'),
    jobApiController = container.resolve("jobApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

/*
* Jobs routes for create job method in jobApiController
*/


job.post('/accept-job',checkApiHeaders,jwtVerifyToken, createJobValidator,(req, res, next) => { jobApiController.createJob(req, res, next); });


/*
* Jobs routes for driver list method in jobApiController
*/

job.get('/driver-list',checkApiHeaders,createdriverListValidator,(req, res, next) => { jobApiController.driverList(req, res, next); });


/*
* Jobs routes for save job
*/

job.post('/save-job',checkApiHeaders,jwtVerifyToken,saveJobValidation,(req, res, next) => { jobApiController.saveJob(req, res, next); });






export { job };