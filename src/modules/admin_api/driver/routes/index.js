import { Router } from "express";
import { driverIdValidator } from "../validators/driverIdValidator";
import { changeDriverDocStatusValidator, chnageDriverDocStatusValidator } from "../validators/changeDriverDocStatusValidator";
import { userIdValidator } from "../validators/userIdValidator";
import { changeDriverServiceStatusValidator } from "../validators/changeDriverServiceStatusValidator";
import { changeDriverVehicleStatusValidator } from "../validators/changeDriverVehicleStatusValidator";
import { driverPaymentValidators } from "../validators/driverPaymentValidators";
import { driverCommissionValidators } from "../validators/driverCommissionValidators";
import { updateProfileValidator } from "../validators/updateProfileValidator";
import { documentValidator } from "../validators/documentValidator";
import { vehicleValidator } from "../validators/vehicleValidator";

// create object for driver controller routes
const driver = new Router();

// Import the container
const container = require('~/dependency'),
    driverController = container.resolve("driverController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");

// Create routes for driver list service method in driverController
driver.get("/driver-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { driverController.driverList(req, res, next); });

// Create routes for driver details service method in driverController
driver.post("/driver-details", checkApiHeaders, jwtVerifyToken, verifyAccess, driverIdValidator, (req, res, next) => { driverController.driverDetails(req, res, next); });

// Create routes for change driver documents status service method in driverController
driver.patch("/change-driver-document-status", checkApiHeaders, jwtVerifyToken, verifyAccess, changeDriverDocStatusValidator, (req, res, next) => { driverController.changeDriverDocStatus(req, res, next); });

// Create routes for change user status service method in driverController
driver.patch("/change-user-status", checkApiHeaders, jwtVerifyToken, verifyAccess, userIdValidator, (req, res, next) => { driverController.changeUserStatus(req, res, next); });

// Create routes for change driver service status service method in driverController
driver.patch("/change-driver-service-status", checkApiHeaders, jwtVerifyToken, verifyAccess, changeDriverServiceStatusValidator, (req, res, next) => { driverController.changeDriverServiceStatus(req, res, next); });

// Create routes for change driver vehicle status service method in driverController
driver.patch("/change-driver-vehicle-status", checkApiHeaders, jwtVerifyToken, verifyAccess, changeDriverVehicleStatusValidator, (req, res, next) => { driverController.changeDriverVehicleStatus(req, res, next); });

// Create routes for driver review list service method in driverController
driver.get("/driver-review-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { driverController.driverReviewList(req, res, next); });

// Create routes for driver payment
driver.put("/driver-payment", checkApiHeaders, jwtVerifyToken, verifyAccess,driverPaymentValidators, (req, res, next) => { driverController.getDriverPendingPayments(req, res, next); });

// Create routes for driver update commission
driver.put("/driver-commission/:driver_id", checkApiHeaders, jwtVerifyToken, verifyAccess,driverCommissionValidators, (req, res, next) => { driverController.updateDriverCommission(req, res, next); });

// Create routes for get driver commission
driver.get("/driver-commission/:driver_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { driverController.getDriverCommission(req, res, next); });

//routes for driver last location
driver.get('/driver-last-location', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { driverController.driverLastLocation(req, res, next); });

driver.put('/profile/:driver_id', checkApiHeaders, jwtVerifyToken, verifyAccess, updateProfileValidator, (req, res, next) => { driverController.updateProfile(req, res, next); });
export { driver };

driver.post("/document/:driver_id", checkApiHeaders, jwtVerifyToken, verifyAccess, documentValidator, (req, res, next) => { driverController.saveDocument(req, res, next); });

// routes for save vehicle 
driver.post("/vehicle/:driver_id", checkApiHeaders, jwtVerifyToken, verifyAccess, vehicleValidator, (req, res, next) => { driverController.saveVehicleData(req, res, next); });

// routes for delete vehicle 
driver.delete("/vehicle/:driver_vehicle_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { driverController.deleteVehicle(req, res, next); });

// Get stripe connected account details
driver.get("/driver/:driver_id/connectedAccount", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res) => { driverController.connectedAccountDetails(req, res); });
