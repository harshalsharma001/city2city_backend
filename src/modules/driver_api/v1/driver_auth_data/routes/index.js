import { Router } from "express";
import { driverSignupValidator } from "../validators/driverSignupValidator";
import { driverLoginValidator } from "../validators/driverLoginValidator";
import { driverForgotPasswordValidator } from "../validators/driverForgotPasswordValidator";
import { driverUpdatePasswordValidator } from "../validators/driverUpdatePasswordValidator";
import { updateProfileValidator } from "~/validators/v1/updateProfileValidator"
import { changePasswordValidator } from "~/validators/v1/changePasswordValidator"
import { userLocationValidator } from "~/validators/v1/userLocationValidator"



/** Create object for auth controller routes */
const driverAuth = new Router();

/** Import the container */
    const container = require('~/dependency'),
    driverAuthApiController = container.resolve("driverAuthApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");


/*
* Create routes for sign up method in driver auth controller
*/

driverAuth.post('/signup',checkApiHeaders,driverSignupValidator,(req, res, next) => { driverAuthApiController.driverSignup(req, res, next); });

/*
* Create routes for login method in driver auth controller
*/

driverAuth.post('/login',checkApiHeaders,driverLoginValidator,(req, res, next) => { driverAuthApiController.driverLogin(req, res, next); });

/*
* Create routes for forgot password method in driver auth controller
*/

driverAuth.patch('/forgot-password',checkApiHeaders,driverForgotPasswordValidator,(req, res, next) => {
    driverAuthApiController.driverForgotPassword(req, res, next);})


/*
* Create routes for update password method in driver auth controller
*/

driverAuth.patch('/update-password',checkApiHeaders,driverUpdatePasswordValidator,(req, res, next) => {
    driverAuthApiController.driverUpdatePassword(req, res, next);})

/**
 * Create route for delete account
 */
driverAuth.delete('/delete-account', checkApiHeaders, jwtVerifyToken, (req, res, next) => { driverAuthApiController.deleteAccount(req, res, next); });

/**
 * Create route for logout account
 */
driverAuth.put('/logout-account', checkApiHeaders, jwtVerifyToken, (req, res, next) => { driverAuthApiController.logoutAccount(req, res, next); });

/**
 * Create route for update profile
*/
driverAuth.put('/profile', checkApiHeaders, jwtVerifyToken, updateProfileValidator, (req, res, next) => { driverAuthApiController.updateProfile(req, res, next); });

/**
 * Create route for get profile
*/
driverAuth.get('/profile', checkApiHeaders, jwtVerifyToken, (req, res, next) => { driverAuthApiController.getProfile(req, res, next); });

/**
 * Create route for change password
*/
driverAuth.put('/change-password', checkApiHeaders, jwtVerifyToken, changePasswordValidator, (req, res, next) => { driverAuthApiController.changePassword(req, res, next); });

/**
 * Create route for save location data
*/
driverAuth.post('/location', checkApiHeaders, jwtVerifyToken, userLocationValidator, (req, res, next) => { driverAuthApiController.saveLocationData(req, res, next); });

export { driverAuth };