import { Router } from "express";
import { masterDataValidator } from "../validators/masterDataValidator";
import { vehicleTypeValidator } from "../validators/vehicleTypeValidator";
import { vehicleTypeStatusValidator } from "../validators/vehicleTypeStatusValidator";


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
master.post("/vehicle-type", checkApiHeaders, jwtVerifyToken, vehicleTypeValidator, (req, res, next) => { masterDataController.saveVehicleType(req, res, next); });

// Create routes for vehicle type list method in vehicleController
master.get("/vehicle-type", checkApiHeaders, jwtVerifyToken, (req, res, next) => { masterDataController.vehicleTypeList(req, res, next); });

// Create routes for vehicle type delete method in vehicleController
master.delete("/vehicle-type/:vehicle_id", checkApiHeaders, jwtVerifyToken, (req, res, next) => { masterDataController.deleteVehicleType(req, res, next); });

// Create routes for vehicle type delete method in vehicleController
master.put("/vehicle-type/:vehicle_id/changeStatus", checkApiHeaders, jwtVerifyToken, vehicleTypeStatusValidator,(req, res, next) => { masterDataController.changeVehicleStatus(req, res, next); });

export { master };