import { Router } from "express";
import { replySupportValidator } from "../validators/replySupportValidator";

// create object for support controller routes
const support = new Router();

// Import the container
const container = require('~/dependency'),
    supportController = container.resolve("supportController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

/**
* Create route to get support category list
*/
support.get('/support-list', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { supportController.supportList(req, res, next); });

/**
 * Create route to get support category list
*/
support.get('/support-category-list', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { supportController.supportCategoryList(req, res, next); });

// Routes to delete support data
support.delete('/delete-support-data', checkApiHeaders, jwtVerifyToken, (req, res, next) => { supportController.deleteSupportData(req, res, next); });

// Routes to reply support email
support.post('/reply-support', checkApiHeaders, jwtVerifyToken, replySupportValidator, (req, res, next) => { supportController.replySupport(req, res, next); });

export { support };