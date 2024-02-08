import { Router } from "express";
import { signupValidator } from "../validators/signupValidator";
import { loginValidator } from "../validators/loginValidator";
import { forgotPasswordValidator } from "../validators/forgotPasswordValidator";
import { updatePasswordValidator } from "../validators/updatePasswordValidator";

// create object for auth controller routes
const driverAuth = new Router();

// Import the container
const container = require('~/dependency'),
    authApiController = container.resolve("authApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* Create routes for sign up method in authController
*/


driverAuth.post('/signup',checkApiHeaders,signupValidator, (req, res, next) => { authApiController.signup(req, res, next); });



/**
 * Create route for login method in authController
 */
driverAuth.post('/login', checkApiHeaders, loginValidator, (req, res, next) => { authApiController.login(req, res, next); });

/**
 * Create route for send forgot password mail method in authController
 */
driverAuth.patch('/forgot-password', checkApiHeaders, forgotPasswordValidator, (req, res, next) => { authApiController.forgotPassword(req, res, next); });

/**
 * Create route for send forgot password mail method in authController
 */
driverAuth.patch('/update-password', checkApiHeaders, updatePasswordValidator, (req, res, next) => { authApiController.updatePassword(req, res, next); });

export { driverAuth };