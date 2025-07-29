import { Router } from "express";
import { customerIdValidator } from "../validators/customerIdValidator";
import { guestCustomerValidator } from "../validators/guestCustomerValidator";
import { updateProfileValidator } from "../validators/updateProfileValidator";

// create object for customer controller routes
const customer = new Router();

// Import the container
const container = require('~/dependency'),
    customerController = container.resolve("customerController"),
    adminCustomerController = container.resolve("adminCustomerController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for customer list service method in customerController
customer.get("/customer-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { customerController.customerList(req, res, next); });

// Create routes for customer details service method in customerController
customer.post("/customer-details", checkApiHeaders, jwtVerifyToken, verifyAccess, customerIdValidator, (req, res, next) => { customerController.customerDetails(req, res, next); });

// Create routes for creating guest customer service method in customerController
customer.post("/create-guest-customer", checkApiHeaders, jwtVerifyToken, verifyAccess, guestCustomerValidator, (req, res, next) => { customerController.createGuestCustomer(req, res, next); });

// Create routes for update customer profile in customerController
customer.put('/customer-profile/:customerId', checkApiHeaders, jwtVerifyToken, updateProfileValidator, (req, res, next) => {
    adminCustomerController.updateCustomerProfile(req, res, next);
});

export { customer };