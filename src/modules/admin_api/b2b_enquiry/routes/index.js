import { Router } from "express";
import { b2bEnquiryValidator } from "../validators/b2bEnquiryValidator";

// create object for b2bEnquiry controller routes
const b2bEnquiry = new Router();

// Import the container
const container = require('~/dependency'),
    b2bEnquiryController = container.resolve("b2bEnquiryController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");

// Create routes for b2bEnquiry list service method in b2bEnquiryController
b2bEnquiry.get("/b2bEnquiry-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { b2bEnquiryController.b2bEnquiryList(req, res, next); });

// Create routes for delete b2bEnquiry service method in b2bEnquiryController
b2bEnquiry.delete("/delete-b2bEnquiry/:id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { b2bEnquiryController.deleteB2bEnquiry(req, res, next); });

// Create routes for reply b2bEnquiry service method in b2bEnquiryController
b2bEnquiry.post("/reply-enquiry", checkApiHeaders, jwtVerifyToken, verifyAccess, b2bEnquiryValidator, (req, res, next) => { b2bEnquiryController.replyEnquiry(req, res, next); });

export { b2bEnquiry };