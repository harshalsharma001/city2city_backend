import { Router } from "express";
import { masterApiValidator } from "../validators/masterApiValidator";

// create object for master controller routes
const master = new Router();

// Import the container
const container = require('~/dependency'),
    masterApiController = container.resolve("masterApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* create routes for vehicle info list method in masterApiController
*/
master.get('/vehicle-info-list', checkApiHeaders, (req, res, next) => { masterApiController.vehicleInfoList(req, res, next); });


/*
* create routes for master data list method in masterApiController
*/

master.get('/master-data-list', checkApiHeaders, masterApiValidator, (req, res, next) => { masterApiController.masterList(req, res, next); });

export { master };