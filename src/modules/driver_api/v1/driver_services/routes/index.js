import { Router } from "express"
import { driverServiceValidator } from "../validators/driverServiceValidator";


// create object for driverService controller routes
const driverService = new Router();

// Import the container
const container = require('~/dependency'),
    driverServiceController = container.resolve("driverServiceController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save driver services method in driverServiceController
driverService.post("/service", checkApiHeaders, jwtVerifyToken, driverServiceValidator, (req, res, next) => { driverServiceController.saveServiceData(req, res, next); });

// Create routes for get driver service method in driverServiceController
driverService.get("/service", checkApiHeaders, jwtVerifyToken, (req, res, next) => { driverServiceController.driverServiceList(req, res, next); });

export { driverService };