import { Router } from "express";
import { driverSignupValidator } from "../validators/driverSignupValidator";



// create object for auth controller routes
const driverAuth = new Router();

// Import the container
    const container = require('~/dependency'),
    driverAuthApiController = container.resolve("driverAuthApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");


/*
* Create routes for sign up method in driver auth controller
*/

driverAuth.post('/signup',checkApiHeaders,driverSignupValidator,(req, res, next) => { driverAuthApiController.driverSignup(req, res, next); });


export { driverAuth };