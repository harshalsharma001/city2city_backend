import { Router } from "express";
import { createJobValidator } from "~/validators/v1/createJobValidator";
import { jobListValidator } from "../validators/jobListValidator";
import { saveJobValidation } from "../validators/saveJobValidation";
import { b2bEnquiryValidator } from "../validators/b2bEnquiryValidator";
import { paymentSummaryValidator } from "../validators/paymentSummaryValidator";
import { createdriverListValidator } from "~/validators/v1/createdriverListValidator"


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


job.post('/accept-job', checkApiHeaders, jwtVerifyToken, createJobValidator, (req, res, next) => { jobApiController.createJob(req, res, next); });


/*
* Jobs routes for driver list method in jobApiController
*/

job.post('/driver-list', checkApiHeaders, createdriverListValidator, (req, res, next) => { jobApiController.driverList(req, res, next); });


/*
* Jobs routes for save job
*/

job.post('/save-job', checkApiHeaders, jwtVerifyToken, saveJobValidation, (req, res, next) => { jobApiController.saveJob(req, res, next); });

/*
* Jobs routes for job list
*/

job.get('/job-list', checkApiHeaders, jwtVerifyToken, jobListValidator, (req, res, next) => { jobApiController.jobList(req, res, next); });

/*
* Jobs routes for job details
*/

job.get('/job-details/:job_id', checkApiHeaders, jwtVerifyToken, (req, res, next) => { jobApiController.jobDetail(req, res, next); });


/*
* Jobs routes for save b2b enquiry
*/

job.post('/save-b2b-enquiry', checkApiHeaders, b2bEnquiryValidator, (req, res, next) => { jobApiController.saveB2bEnquiry(req, res, next); });

/*
* Jobs routes for payment summary
*/

job.get('/payment-summary', checkApiHeaders, jwtVerifyToken, paymentSummaryValidator, (req, res, next) => { jobApiController.paymentSummary(req, res, next); });



export { job };