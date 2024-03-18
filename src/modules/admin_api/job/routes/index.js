import { Router } from "express";
import { jobIdValidator } from "../validator/jobIdValidator";

// create object for job controller routes
const job = new Router();

// Import the container
const container = require('~/dependency'),
    jobAdminController = container.resolve("jobAdminController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for job list service method in jobAdminController
job.get("/job-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => { jobAdminController.jobList(req, res, next); });

// Create routes for job detail service method in jobAdminController
job.post("/job-detail", checkApiHeaders, jwtVerifyToken, jobIdValidator, (req, res, next) => { jobAdminController.jobDetail(req, res, next); });

export { job };