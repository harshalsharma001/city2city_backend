import { Router } from "express";
import { updateServiceChargeValidator } from "../validators/updateServiceChargeValidator";
import { staticRatingValidator } from "../validators/staticRatingValidator";
import { commissionValidator } from "../validators/commissionValidator";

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

// Create routes to update rating
setting.post("/update-rating", checkApiHeaders, jwtVerifyToken, staticRatingValidator, (req, res, next) => { settingController.updateRating(req, res, next); });

// Create routes to fetch ratings
setting.get("/rating-list", checkApiHeaders, (req, res, next) => { settingController.ratingList(req, res, next); });

// Create routes to fetch commission 
setting.get("/setting-options", checkApiHeaders, (req, res, next) => { settingController.fetchCommission(req, res, next); });

// Create routes to update commission 
setting.patch("/update-setting-option", checkApiHeaders, jwtVerifyToken, commissionValidator, (req, res, next) => { settingController.updateCommission(req, res, next); });

/**
 * Create route to get support category list
*/
setting.get('/support-category-list', checkApiHeaders, jwtVerifyToken, (req, res, next) => { settingController.supportCategoryList(req, res, next); });

export { setting };