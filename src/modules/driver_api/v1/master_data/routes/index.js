import { Router } from "express";
import { masterApiValidator } from "../validators/masterApiValidator";

// create object for master controller routes
const master = new Router();

// Import the container
const container = require('~/dependency'),
    driverMasterApiController = container.resolve("driverMasterApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* create routes for vehicle info list method in masterApiController
*/



master.get('/vehicle-info-list', checkApiHeaders, (req, res, next) => { driverMasterApiController.vehicleInfoList(req, res, next); });


master.get('/setting-options', checkApiHeaders, (req, res, next) => { driverMasterApiController.fetchCommission(req, res, next); });

/*
* create routes for master data list method in masterApiController
*/

master.get('/master-data-list', checkApiHeaders, masterApiValidator, (req, res, next) => { driverMasterApiController.masterList(req, res, next); });

/*
* create routes for category data list method in masterApiController
*/

master.get('/category-list', checkApiHeaders, (req, res, next) => { driverMasterApiController.categoriesList(req, res, next); });

master.get("/fetch-tutorial", checkApiHeaders, (req, res, next) => { driverMasterApiController.tutorialList(req, res, next); });

master.get("/faq-list", checkApiHeaders, (req, res, next) => { driverMasterApiController.faqList(req, res, next); });

export { master };