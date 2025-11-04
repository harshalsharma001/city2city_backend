import { Router } from "express";
import { driverSignupValidator } from "../validators/driverSignupValidator";
import { driverLoginValidator } from "../validators/driverLoginValidator";
import { driverForgotPasswordValidator } from "../validators/driverForgotPasswordValidator";
import { driverUpdatePasswordValidator } from "../validators/driverUpdatePasswordValidator";
import { userLocationValidator } from "~/validators/v1/userLocationValidator";
import { validEmailPhoneValidator } from "../validators/validEmailPhoneValidator";
import { phoneNumberValidator } from "~/validators/v1/phoneNumberValidator";
import { verifyOtpValidator } from "~/validators/v1/verifyOtpValidator";

/** Create object for auth controller routes */
const driverAuth = new Router();

/** Import the container */
const container = require('~/dependency'),
    driverAuthApiController = container.resolve("driverAuthApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders")

/*
* Create routes for sign up method in driver auth controller
*/

driverAuth.post('/signup', checkApiHeaders, driverSignupValidator, userLocationValidator, (req, res, next) => { driverAuthApiController.driverSignup(req, res, next); });

/*
* Create routes for login method in driver auth controller
*/

driverAuth.post('/login', checkApiHeaders, driverLoginValidator, (req, res, next) => { driverAuthApiController.driverLogin(req, res, next); });

/*
* Create routes for forgot password method in driver auth controller
*/

driverAuth.patch('/forgot-password', checkApiHeaders, driverForgotPasswordValidator, (req, res, next) => {
    driverAuthApiController.driverForgotPassword(req, res, next);
})


/*
* Create routes for update password method in driver auth controller
*/

driverAuth.patch('/update-password', checkApiHeaders, driverUpdatePasswordValidator, (req, res, next) => {
    driverAuthApiController.driverUpdatePassword(req, res, next);
})

/*
 * create routes for valid email & phone number method in authController
 */
driverAuth.post('/phone-number-email-existance', checkApiHeaders, validEmailPhoneValidator, (req, res, next) => { driverAuthApiController.validPhoneNumberAndEmail(req, res, next); })

// Create route for send OTP method 
driverAuth.post('/send-otp', checkApiHeaders, phoneNumberValidator, (req, res, next) => {     
    driverAuthApiController.sendOtp(req, res, next);
 });

//  Verify otp for driver
driverAuth.post('/verify-otp', checkApiHeaders, verifyOtpValidator, (req, res, next) => {     
    driverAuthApiController.verifyOtp(req, res, next);
 });

export { driverAuth };