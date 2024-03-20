import { Router } from "express";
import { updateServiceChargeValidator } from "../validators/updateServiceChargeValidator";

// create object for setting controller routes
const setting = new Router();

// Import the container
const container = require('~/dependency'),
    settingController = container.resolve("settingController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for service charge data service method in settingController
setting.get("/service-charge-data", checkApiHeaders, jwtVerifyToken, (req, res, next) => { settingController.serviceChargeData(req, res, next); });

// Create routes for update service charge data service method in settingController
setting.patch("/update-service-charge-data", checkApiHeaders, jwtVerifyToken, updateServiceChargeValidator, (req, res, next) => { settingController.updateServiceChargeData(req, res, next); });

// Create routes for service dashboard data service method in settingController
setting.get("/dashboard-data", checkApiHeaders, jwtVerifyToken, (req, res, next) => { settingController.dashboardData(req, res, next); });

export { setting };