import { Router } from "express";
import { masterDataValidator } from "../validators/masterDataValidator";
import { vehicleTypeValidator } from "../validators/vehicleTypeValidator";
import { changeStatusValidator } from "../validators/changeStatusValidator";
import { saveMasterDataValidator } from "../validators/saveMasterDataValidator";
import { updateFloorValidator } from "../validators/updateFloorValidator";


// create object for master controller routes
const master = new Router();

// Import the container
const container = require('~/dependency'),
    masterDataController = container.resolve("masterDataController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");


/*
* create routes for master data list method in masterDataController
*/
// master.get('/master-data-list', checkApiHeaders, masterDataValidator, (req, res, next) => { masterDataController.masterList(req, res, next); });

// Create routes for save vehicle type service method in masterDataController
master.post("/vehicle-type", checkApiHeaders, jwtVerifyToken, verifyAccess, vehicleTypeValidator, (req, res, next) => { masterDataController.saveVehicleType(req, res, next); });

// Create routes for vehicle type list method in masterDataController
master.get("/vehicle-type", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { masterDataController.vehicleTypeList(req, res, next); });

// Create routes for vehicle type delete method in masterDataController
master.delete("/vehicle-type/:vehicle_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { masterDataController.deleteVehicleType(req, res, next); });

// Create routes for vehicle type status change method in masterDataController
master.put("/vehicle-type/:vehicle_id/changeStatus", checkApiHeaders, jwtVerifyToken, verifyAccess, changeStatusValidator, (req, res, next) => { masterDataController.changeVehicleStatus(req, res, next); });

// Create routes for save master data masterDataController
master.post("/save-master-data", checkApiHeaders, jwtVerifyToken, verifyAccess, saveMasterDataValidator, (req, res, next) => { masterDataController.saveMasterData(req, res, next); });

// Create routes for save master data masterDataController
master.get("/master-data-list", checkApiHeaders, jwtVerifyToken, verifyAccess, masterDataValidator, (req, res, next) => { masterDataController.masterDataList(req, res, next); });

// Create routes for vehicle type delete method in masterDataController
master.delete("/master-data/:master_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { masterDataController.deleteMasterData(req, res, next); });

// Create routes for master data status change method in masterDataController
master.put("/master-data/:master_id/changeStatus", checkApiHeaders, jwtVerifyToken, verifyAccess, changeStatusValidator, (req, res, next) => { masterDataController.changeMasterDataStatus(req, res, next); });



master.get("/vehicle-detail/:registration_number", checkApiHeaders, (req, res, next) => { masterDataController.getVehicleInfo(req, res, next); });

export { master };