import { Router } from "express";
import { jobIdValidator } from "../validator/jobIdValidator";
import { createdriverListValidator } from "~/validators/v1/createdriverListValidator"
import { createJobValidator } from "~/validators/v1/createJobValidator";
import { assignJobValidator } from "../validator/assignJobValidator";
import { updateAmountValidator } from "../validator/updateAmountValidator";
import { rescheduleJobValidator } from "../validator/rescheduleJobValidator";
import { driverShufflingListValidator } from "../validator/driverShufflingListValidator";


// create object for job controller routes
const job = new Router();

// Import the container
const container = require('~/dependency'),
    jobAdminController = container.resolve("jobAdminController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");

// Create routes for job list service method in jobAdminController
job.get("/job-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.jobList(req, res, next); });

// Create routes for job detail service method in jobAdminController
job.post("/job-detail", checkApiHeaders, jwtVerifyToken, verifyAccess, jobIdValidator, (req, res, next) => { jobAdminController.jobDetail(req, res, next); });

// Create routes for driver quotation list jobAdminController
job.post("/driver-quotation-list", checkApiHeaders, jwtVerifyToken, verifyAccess, createdriverListValidator, (req, res, next) => { jobAdminController.driverList(req, res, next); });

// Create routes for create job jobAdminController
job.post("/create-job", checkApiHeaders, jwtVerifyToken, verifyAccess, createJobValidator, (req, res, next) => { jobAdminController.createJob(req, res, next); });

// Create routes for assign driver list jobAdminController
job.post("/assign-driver-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.assignDriverList(req, res, next); });

// Create routes for assign job jobAdminController
job.put("/assign-job/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, assignJobValidator, (req, res, next) => { jobAdminController.assignJob(req, res, next); });

// Create routes for cancel job jobAdminController
job.patch("/cancel-job/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.cancelJob(req, res, next); });

// Create routes for remove assigned user jobAdminController
job.delete("/remove-assigned-user/:id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.removeAssignedUser(req, res, next); });

// Create routes for update job amount jobAdminController
job.patch("/update-job-amount/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, updateAmountValidator, (req, res, next) => { jobAdminController.updateJobAmount(req, res, next); });

// Create routes for payment release jobAdminController
job.patch("/payment-release", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.paymentRelease(req, res, next); });

// Create routes for unassign job jobAdminController
job.patch("/unassign-job/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.unassignJob(req, res, next); });

// Create routes for refund job amount jobAdminController
job.patch("/refund-job-amount/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.refundJobAmount(req, res, next); });

// Create routes for reschedule job jobAdminController
job.patch("/reschedule-job/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, rescheduleJobValidator, (req, res, next) => { jobAdminController.rescheduleJob(req, res, next); });

// Create routes for driver shuffling list jobAdminController
job.post("/driver-shuffling-list/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, driverShufflingListValidator, (req, res, next) => { jobAdminController.driverShufflingList(req, res, next); });

// Create routes for driver shuffling process jobAdminController
job.post("/driver-shuffling-process/:job_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { jobAdminController.driverShufflingProcess(req, res, next); });

export { job };