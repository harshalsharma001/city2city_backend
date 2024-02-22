import { Router } from "express"
import { driverRadiusvalidator } from "../validators/driverRadiusvalidator";


// create object for driverRadius controller routes
const driverRadius = new Router();

// Import the container
const container = require('~/dependency'),
    driverRadiusController = container.resolve("driverRadiusController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save driver radius method in driverRadiusController
driverRadius.put("/radius", checkApiHeaders, jwtVerifyToken, driverRadiusvalidator, (req, res, next) => { driverRadiusController.saveRadiusData(req, res, next); });

// Create routes for get driver radius method in driverRadiusController
driverRadius.get("/radius", checkApiHeaders, jwtVerifyToken, (req, res, next) => { driverRadiusController.driverRadiusList(req, res, next); });

export { driverRadius };