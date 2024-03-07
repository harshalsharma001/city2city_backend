import { Router } from "express";
import { jobListValidator } from "../validators/jobListValidator";
import { changeJobReqStatusValidator } from "../validators/changeJobReqStatusValidator";


// create object for job controller routes
const job = new Router();

// Import the container
const container = require('~/dependency'),
    jobController = container.resolve("jobController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

/*
* Create routes for job list method in jobController
*/

job.get('/job-list', checkApiHeaders, jwtVerifyToken, jobListValidator, (req, res, next) => { jobController.jobList(req, res, next); });

/*
* Jobs routes for job details
*/

job.get('/job-details/:job_id', checkApiHeaders, jwtVerifyToken, (req, res, next) => { jobController.jobDetail(req, res, next); });

/*
* Create routes for job request status change method in jobController
*/
job.put("/job-request-status/:job_id", checkApiHeaders, jwtVerifyToken, changeJobReqStatusValidator, (req, res, next) => { jobController.changeRequestStatus(req, res, next); });


export { job };