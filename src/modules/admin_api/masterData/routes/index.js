import { Router } from "express";
import { masterDataValidator } from "../validators/masterDataValidator";

// create object for master controller routes
const master = new Router();

// Import the container
const container = require('~/dependency'),
    masterDataController = container.resolve("masterDataController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");


/*
* create routes for master data list method in masterDataController
*/
// master.get('/master-data-list', checkApiHeaders, masterDataValidator, (req, res, next) => { masterDataController.masterList(req, res, next); });

// Create routes for save vehicle type service method in vehicleController
master.post("/vehicle-type", checkApiHeaders, jwtVerifyToken, (req, res, next) => { masterDataController.saveVehicleType(req, res, next); });

export { master };