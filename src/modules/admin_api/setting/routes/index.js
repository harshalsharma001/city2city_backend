import { Router } from "express";
import { updateServiceChargeValidator } from "../validators/updateServiceChargeValidator";
import { staticRatingValidator } from "../validators/staticRatingValidator";
import { commissionValidator } from "../validators/commissionValidator";
import { addQuestionValidator } from "../validators/addQuestionValidator";

// create object for setting controller routes
const setting = new Router();

// Import the container
const container = require('~/dependency'),
    settingController = container.resolve("settingController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for service charge data service method in settingController
setting.get("/service-charge-data", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { settingController.serviceChargeData(req, res, next); });

// Create routes for update service charge data service method in settingController
setting.patch("/update-service-charge-data", checkApiHeaders, jwtVerifyToken, verifyAccess, updateServiceChargeValidator, (req, res, next) => { settingController.updateServiceChargeData(req, res, next); });

// Create routes for service dashboard data service method in settingController
setting.get("/dashboard-data", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { settingController.dashboardData(req, res, next); });

// Create routes to update rating
setting.post("/update-rating", checkApiHeaders, jwtVerifyToken, verifyAccess, staticRatingValidator, (req, res, next) => { settingController.updateRating(req, res, next); });

// Create routes to fetch ratings
setting.get("/rating-list", checkApiHeaders, (req, res, next) => { settingController.ratingList(req, res, next); });

// Create routes to fetch commission 
setting.get("/setting-options", checkApiHeaders, (req, res, next) => { settingController.fetchCommission(req, res, next); });

// Create routes to update commission 
setting.patch("/update-setting-option", checkApiHeaders, jwtVerifyToken, verifyAccess, commissionValidator, (req, res, next) => { settingController.updateCommission(req, res, next); });

//  Create route to get faq list
setting.get('/faq-list', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { settingController.faqList(req, res, next); });

//  Create route to get faq list
setting.put('/add-faq', checkApiHeaders, jwtVerifyToken, verifyAccess, addQuestionValidator, (req, res, next) => { settingController.addQuestion(req, res, next); });

//  Create route to get faq list
setting.delete('/delete-faq', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { settingController.deleteQuestion(req, res, next); });

//  Create route to delete user account
setting.delete('/delete-account/:userId', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { settingController.deleteAccount(req, res, next); });


export { setting };