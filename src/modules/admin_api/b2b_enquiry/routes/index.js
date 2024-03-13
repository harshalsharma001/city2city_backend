import { Router } from "express";

// create object for b2bEnquiry controller routes
const b2bEnquiry = new Router();

// Import the container
const container = require('~/dependency'),
    b2bEnquiryController = container.resolve("b2bEnquiryController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for b2bEnquiry list service method in b2bEnquiryController
b2bEnquiry.get("/b2bEnquiry-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => { b2bEnquiryController.b2bEnquiryList(req, res, next); });

export { b2bEnquiry };