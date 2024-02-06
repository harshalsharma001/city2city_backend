import { Router } from "express";
import { authApiValidator } from "../validators/authApiValidator";

// create object for auth controller routes
const auth = new Router();

// Import the container
const container = require('~/dependency'),
    authApiController = container.resolve("authApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* Create routes for sign up method in authController
*/
auth.post('/signup',checkApiHeaders,authApiValidator, (req, res, next) => { authApiController.signup(req, res, next); });



export { auth };