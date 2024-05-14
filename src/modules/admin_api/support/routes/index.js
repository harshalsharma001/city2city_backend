import { Router } from "express";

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

support.delete('/delete-support-data', checkApiHeaders, jwtVerifyToken, (req, res, next) => { supportController.deleteSupportData(req, res, next); });

export { support };