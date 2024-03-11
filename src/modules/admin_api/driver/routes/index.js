import { Router } from "express";
import { driverIdValidator } from "../validators/driverIdValidator";

// create object for driver controller routes
const driver = new Router();

// Import the container
const container = require('~/dependency'),
    driverController = container.resolve("driverController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for driver list service method in driverController
driver.get("/driver-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => { driverController.driverList(req, res, next); });

// Create routes for driver details service method in driverController
driver.post("/driver-details", checkApiHeaders, jwtVerifyToken, driverIdValidator, (req, res, next) => { driverController.driverDetails(req, res, next); });

export { driver };