import { Router } from "express"
import { vehicleValidator } from "../validators/vehicleValidator";


// create object for driver vehicle controller routes
const vehicle = new Router();

// Import the container
const container = require('~/dependency'),
    vehicleController = container.resolve("vehicleController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save vehicle service method in vehicleController
vehicle.post("/vehicle", checkApiHeaders, jwtVerifyToken, vehicleValidator, (req, res, next) => { vehicleController.saveVehicleData(req, res, next); });

// Create routes for get driver vehicle method in vehicleController
vehicle.get("/vehicle", checkApiHeaders, jwtVerifyToken, (req, res, next) => { vehicleController.getVehicleList(req, res, next); });

// Create routes for delete driver vehicle method in vehicleController
vehicle.delete("/vehicle/:driver_vehicle_id", checkApiHeaders, jwtVerifyToken, (req, res, next) => { vehicleController.deleteVehicle(req, res, next); });

export { vehicle };