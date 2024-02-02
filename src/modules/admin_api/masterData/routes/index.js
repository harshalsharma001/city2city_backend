import { Router } from "express";
import { masterDataValidator } from "../validators/masterDataValidator";

// create object for master controller routes
const master = new Router();

// Import the container
const container = require('~/dependency'),
    masterDataController = container.resolve("masterDataController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* create routes for master data list method in masterDataController
*/
// master.get('/master-data-list', checkApiHeaders, masterDataValidator, (req, res, next) => { masterDataController.masterList(req, res, next); });

export { master };