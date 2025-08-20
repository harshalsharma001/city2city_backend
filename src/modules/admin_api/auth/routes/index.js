import { Router } from "express";
import { loginValidator } from "../validators/loginValidator";
import { forgotPasswordValidator } from "../validators/forgotPasswordValidator";
import { resetPasswordValidator } from "../validators/resetPasswordValidator";
import { phoneNumberValidator } from "~/validators/v1/phoneNumberValidator";


// create object for auth controller routes
const adminAuth = new Router();

// Import the container
const container = require('~/dependency'),
    authController = container.resolve("authController"),
    checkApiHeaders = container.resolve("checkApiHeaders");


/*
* Create routes for login method in admin auth controller
*/
adminAuth.post('/login', checkApiHeaders, loginValidator, (req, res, next) => { authController.adminLogin(req, res, next); });

/*
* Create routes for forgot password method in auth controller
*/

adminAuth.post('/forgot-password', checkApiHeaders, forgotPasswordValidator, (req, res, next) => { authController.forgotPassword(req, res, next); });

/*
* Create routes for reset password method in auth controller
*/

adminAuth.put('/reset-password', checkApiHeaders, resetPasswordValidator, (req, res, next) => { authController.resetPassword(req, res, next); })

adminAuth.post('/phone-verify', checkApiHeaders,phoneNumberValidator, (req, res, next) => { authController.phoneVerify(req, res, next); })

export { adminAuth };
