import { Router } from "express";
import { createJobValidator } from "../validators/createJobValidator";

// create object for auth controller routes
const job = new Router();

// Import the container
const container = require('~/dependency'),
    jobApiController = container.resolve("jobApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

/*
* Create routes for create job method in authController
*/


job.post('/create-job',checkApiHeaders,jwtVerifyToken, createJobValidator,(req, res, next) => { jobApiController.createJob(req, res, next); });



export { job };