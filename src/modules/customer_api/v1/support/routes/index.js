import { Router } from "express"
import { supportValidator } from "../validators/supportValidator";


// create object for support controller routes
const support = new Router();

// Import the container
const container = require('~/dependency'),
    supportController = container.resolve("supportController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save support  method in supportController
support.post("/support", checkApiHeaders, jwtVerifyToken, supportValidator, (req, res, next) => { supportController.saveSupportData(req, res, next); });


export { support };