import { Router } from "express";
import { signupValidator } from "../validators/signupValidator";
import { loginValidator } from "../validators/loginValidator";

// create object for auth controller routes
const auth = new Router();

// Import the container
const container = require('~/dependency'),
    authApiController = container.resolve("authApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* Create routes for sign up method in authController
*/


auth.post('/signup',checkApiHeaders,signupValidator, (req, res, next) => { authApiController.signup(req, res, next); });



/**
 * Create route for login method in authController
 */
auth.post('/login', checkApiHeaders, loginValidator, (req, res, next) => { authApiController.login(req, res, next); });


export { auth };