import { Router } from "express";
import { signupValidator } from "../validators/signupValidator";
import { loginValidator } from "../validators/loginValidator";
import { forgotPasswordValidator } from "../validators/forgotPasswordValidator";
import { updatePasswordValidator } from "../validators/updatePasswordValidator";

// create object for auth controller routes
const auth = new Router();

// Import the container
const container = require('~/dependency'),
    authApiController = container.resolve("authApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

/*
* Create routes for sign up method in authController
*/


auth.post('/signup',checkApiHeaders,signupValidator, (req, res, next) => { authApiController.signup(req, res, next); });



/**
 * Create route for login method in authController
 */
auth.post('/login', checkApiHeaders, loginValidator, (req, res, next) => { authApiController.login(req, res, next); });

/**
 * Create route for send forgot password mail method in authController
 */
auth.patch('/forgot-password', checkApiHeaders, forgotPasswordValidator, (req, res, next) => { authApiController.forgotPassword(req, res, next); });

/**
 * Create route for send forgot password mail method in authController
 */
auth.patch('/update-password', checkApiHeaders, updatePasswordValidator, (req, res, next) => { authApiController.updatePassword(req, res, next); });

/**
 * Create route for delete account
 */
auth.delete('/delete-account', checkApiHeaders, jwtVerifyToken, (req, res, next) => { authApiController.deleteAccount(req, res, next); });

export { auth };