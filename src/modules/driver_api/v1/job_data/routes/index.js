import { Router } from "express";
import { jobListValidator } from "../validators/jobListValidator";
import { changeJobReqStatusValidator } from "../validators/changeJobReqStatusValidator";
import { trackJobValidator } from "../validators/trackJobValidator";
import { reqForPayoutValidator } from "../validators/reqForPayoutValidator";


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

/*
* Create routes for track job status method in jobController
*/
job.patch("/track-job-status", checkApiHeaders, jwtVerifyToken, trackJobValidator, (req, res, next) => { jobController.trackJobStatus(req, res, next); });

/*
* Create routes for request for payout method in jobController
*/
job.patch("/request-for-payout/:job_id", checkApiHeaders, jwtVerifyToken, reqForPayoutValidator, (req, res, next) => { jobController.requestForPayout(req, res, next); });


export { job };