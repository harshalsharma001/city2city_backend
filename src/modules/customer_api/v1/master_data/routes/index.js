import { Router } from "express";
import { masterApiValidator } from "../validators/masterApiValidator";

// create object for master controller routes
const master = new Router();

// Import the container
const container = require('~/dependency'),
    masterApiController = container.resolve("masterApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* create routes for master data list method in masterApiController
*/
master.get('/vehicle-info-list', checkApiHeaders, (req, res, next) => { masterApiController.vehicleInfoList(req, res, next); });


master.get('/category-list', checkApiHeaders, (req, res, next) => { masterApiController.categoriesList(req, res, next); });


master.get('/master-data-list', checkApiHeaders, masterApiValidator, (req, res, next) => { masterApiController.masterList(req, res, next); });

master.get('/setting-options', checkApiHeaders, (req, res, next) => { masterApiController.fetchCommission(req, res, next); });

master.get("/fetch-tutorial", checkApiHeaders, (req, res, next) => { masterApiController.tutorialList(req, res, next); });

master.get("/faq-list", checkApiHeaders, (req, res, next) => { masterApiController.faqList(req, res, next); });

master.get("/vehicle-detail/:registration_number", checkApiHeaders, (req, res, next) => { masterApiController.getVehicleInfo(req, res, next); });

export { master };