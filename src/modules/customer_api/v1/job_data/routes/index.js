import { Router } from "express";
import { createJobValidator } from "~/validators/v1/createJobValidator";
import { jobListValidator } from "../validators/jobListValidator";
import { saveJobValidation } from "../validators/saveJobValidation";
import { b2bEnquiryValidator } from "../validators/b2bEnquiryValidator";
import { paymentSummaryValidator } from "../validators/paymentSummaryValidator";
import { createdriverListValidator } from "~/validators/v1/createdriverListValidator"
import { giveRatingValidator } from "../validators/giveRatingValidator";
import { jobIdValidator } from "../validators/jobIdValidator";
import { paymentIntentValidator } from "../validators/paymentIntentValidator";

// create object for auth controller routes
const job = new Router();

// Import the container
const container = require('~/dependency'),
    jobApiController = container.resolve("jobApiController"),
    paymentApiController = container.resolve("paymentApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");

/*
* Jobs routes for create job method in jobApiController
*/


job.post('/accept-job', checkApiHeaders, jwtVerifyToken, verifyAccess, createJobValidator, (req, res, next) => { jobApiController.createJob(req, res, next); });


/*
* Jobs routes for driver list method in jobApiController
*/

job.post('/driver-list', checkApiHeaders, createdriverListValidator, (req, res, next) => { jobApiController.driverList(req, res, next); });


/*
* Jobs routes for save job
*/

job.post('/save-job', checkApiHeaders, jwtVerifyToken, verifyAccess, saveJobValidation, (req, res, next) => { jobApiController.saveJob(req, res, next); });

/*
* Jobs routes for job list
*/

job.get('/job-list', checkApiHeaders, jwtVerifyToken, verifyAccess, jobListValidator, (req, res, next) => { jobApiController.jobList(req, res, next); });

/*
* Jobs routes for job details
*/

job.get('/job-details/:job_id', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobApiController.jobDetail(req, res, next); });


/*
* Jobs routes for save b2b enquiry
*/

job.post('/save-b2b-enquiry', checkApiHeaders, b2bEnquiryValidator, (req, res, next) => { jobApiController.saveB2bEnquiry(req, res, next); });

/*
* Jobs routes for payment summary
*/

job.get('/payment-summary', checkApiHeaders, jwtVerifyToken, verifyAccess, paymentSummaryValidator, (req, res, next) => { jobApiController.paymentSummary(req, res, next); });

/*
* Jobs track routes for save b2b enquiry
*/

job.get('/track-job', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobApiController.trackJob(req, res, next); });

/*
* Give review rating routes for save b2b enquiry
*/

job.post('/give-review-rating', checkApiHeaders, jwtVerifyToken, verifyAccess, giveRatingValidator, (req, res, next) => { jobApiController.giveReviewRating(req, res, next); });

/**
 *  Create payment intent route
 */
job.post('/create-payment-intent', checkApiHeaders, jwtVerifyToken, verifyAccess, paymentIntentValidator, (req, res, next) => { paymentApiController.createPaymentIntent(req, res, next); });

/**
 *  Coupon list
 */
job.get('/coupon-list', checkApiHeaders, (req, res, next) => { jobApiController.couponList(req, res, next); });

/*
* Jobs routes for cancel job
*/
job.patch('/cancel-job/:job_id', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobApiController.cancelJob(req, res, next); });

/*
* Jobs routes for driver last location
*/
job.get('/driver-last-location', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobApiController.driverLastLocation(req, res, next); });

/*
*  Check coupon valid or not  
*/
job.get('/check-valid-coupon', checkApiHeaders, (req, res, next) => { jobApiController.checkCoupon(req, res, next); });

export { job };