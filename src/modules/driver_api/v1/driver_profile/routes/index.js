import { Router } from "express"
import { documentValidator } from "../validators/documentValidator";
import { driverRadiusvalidator } from "../validators/driverRadiusvalidator";
import { driverServiceValidator } from "../validators/driverServiceValidator";
import { vehicleValidator } from "../validators/vehicleValidator";
import { priceSettingValidator } from "../validators/priceSettingValidator";
import { scheduleValidation } from "../validators/scheduleValidation";
import { changeNotiStatusValidator } from "~/validators/v1/changeNotiStatusValidator";
import { updateProfileValidator } from "~/validators/v1/updateProfileValidator"
import { changePasswordValidator } from "~/validators/v1/changePasswordValidator"
import { userLocationValidator } from "~/validators/v1/userLocationValidator"
import { contactSupportValidator } from "../validators/contactSupportValidator";
import { updateBankInfo } from "../validators/updateBankInfo";


// create object for driver profile controller routes
const profile = new Router();

// Import the container
const container = require('~/dependency'),
    profileController = container.resolve("profileController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");

// Create routes for save document service method in profileController
profile.post("/document", checkApiHeaders, jwtVerifyToken, verifyAccess, documentValidator, (req, res, next) => { profileController.saveDocument(req, res, next); });

// Create routes for get driver document method in profileController
profile.get("/document", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.getDocumentList(req, res, next); });


// Create routes for save driver radius method in profileController
profile.put("/radius", checkApiHeaders, jwtVerifyToken, verifyAccess, driverRadiusvalidator, (req, res, next) => { profileController.saveRadiusData(req, res, next); });

// Create routes for get driver radius method in profileController
profile.get("/radius", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.driverRadiusList(req, res, next); });

// Create routes for save driver services method in profileController
profile.post("/service", checkApiHeaders, jwtVerifyToken, verifyAccess, driverServiceValidator, (req, res, next) => { profileController.saveServiceData(req, res, next); });

// Create routes for get driver service method in profileController
profile.get("/service", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.driverServiceList(req, res, next); });

// Create routes for save vehicle service method in profileController
profile.post("/vehicle", checkApiHeaders, jwtVerifyToken, verifyAccess, vehicleValidator, (req, res, next) => { profileController.saveVehicleData(req, res, next); });

// Create routes for get driver vehicle method in profileController
profile.get("/vehicle", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.getVehicleList(req, res, next); });

// Create routes to get driver vehicle detail in profileController
profile.get("/vehicle-detail", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.getVehicleDetail(req, res, next); });

// Create routes for delete driver vehicle method in profileController
profile.delete("/vehicle/:driver_vehicle_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.deleteVehicle(req, res, next); });

// Create routes for save price setting method in profileController
profile.post("/save-price", checkApiHeaders, jwtVerifyToken, verifyAccess, priceSettingValidator, (req, res, next) => { profileController.savePriceData(req, res, next); });

// Create routes for get price setting method in profileController
profile.get("/price-setting-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.priceSettingList(req, res, next); });

/*
 * create routes for save driver schedule method in profileController
*/
profile.post("/save-schedule", checkApiHeaders, jwtVerifyToken, verifyAccess, scheduleValidation, (req, res, next) => { profileController.saveSchedule(req, res, next); });

/*
 * create routes for get driver schedule list method in profileController
*/
profile.get("/schedule-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.getScheduleList(req, res, next); });

// Create routes for change notification status service method in profileController
profile.put("/change-notifiaction-status", checkApiHeaders, jwtVerifyToken, verifyAccess, changeNotiStatusValidator, (req, res, next) => { profileController.changeNotificationStatus(req, res, next); });

/**
 * Create route for delete account
 */
profile.delete('/delete-account', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.deleteAccount(req, res, next); });

/**
 * Create route for logout account
 */
profile.put('/logout-account', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.logoutAccount(req, res, next); });

/**
 * Create route for update profile
*/
profile.put('/profile', checkApiHeaders, jwtVerifyToken, verifyAccess, updateProfileValidator, (req, res, next) => { profileController.updateProfile(req, res, next); });

/**
 * Create route for get profile
*/
profile.get('/profile', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.getProfile(req, res, next); });

/**
 * Create route for change password
*/
profile.put('/change-password', checkApiHeaders, jwtVerifyToken, verifyAccess, changePasswordValidator, (req, res, next) => { profileController.changePassword(req, res, next); });

/**
 * Create route for save location data
*/
profile.post('/location', checkApiHeaders, jwtVerifyToken, verifyAccess, userLocationValidator, (req, res, next) => { profileController.saveLocationData(req, res, next); });

/**
 * Create route for save contact suppor
*/
profile.post('/save-contact-support', checkApiHeaders, jwtVerifyToken, verifyAccess, contactSupportValidator, (req, res, next) => { profileController.saveContactSupportData(req, res, next); });

/**
 * Create route to get support category list
*/
profile.get('/support-category-list', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.supportCategoryList(req, res, next); });

/**
 * Create route to fetch bank info
*/
profile.get('/fetch-bank-info', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.fetchBankInfo(req, res, next); });

/**
 * Create route to update bank info
*/
profile.patch('/update-bank-info', checkApiHeaders, jwtVerifyToken, verifyAccess, updateBankInfo, (req, res, next) => { profileController.updateBankInfo(req, res, next); });

/**
 * Create route for update driver status
*/
profile.put('/update-driver-service-status', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.updateDriverServiceStatus(req, res, next); });

export { profile };