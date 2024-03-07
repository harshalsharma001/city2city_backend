import { Router } from "express";
import { customerIdValidator } from "../validators/customerIdValidator";

// create object for customer controller routes
const customer = new Router();

// Import the container
const container = require('~/dependency'),
    customerController = container.resolve("customerController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for customer list service method in customerController
customer.get("/customer-list", checkApiHeaders, jwtVerifyToken, (req, res, next) => { customerController.customerList(req, res, next); });

// Create routes for customer details service method in customerController
customer.post("/customer-details", checkApiHeaders, jwtVerifyToken, customerIdValidator, (req, res, next) => { customerController.customerDetails(req, res, next); });

export { customer };