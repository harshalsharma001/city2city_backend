import { Router } from "express";

// Create a Router instance for user payment routes
const payment = new Router();

// Import the dependency container
const container = require('~/dependency'),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve('jwtVerifyToken'),
    paymentController = container.resolve('paymentController');

    // create guide connected account
    payment.post('/createConnectedAccount', checkApiHeaders, jwtVerifyToken, (req, res) => {
        paymentController.createConnectedAccount(req, res);
    });

    // stripe refresh url
    payment.get('/refresh/:accountId', (req, res) => {
        console.log(`stripe refresh url:`, req.url);
    });

    // stripe return url
    payment.get('/return/:accountId', (req, res) => {
        paymentController.payoutEnable(req, res);
    });


      // stripe return url
    payment.get('/updatePayoutStatus', checkApiHeaders, jwtVerifyToken, (req, res) => {
        paymentController.payoutEnableForWebSite(req, res);
    });

    // webhook url
    payment.post('/webhook', (req, res) => {
        paymentController.payoutEnableFromWebhook(req, res);
    });
    // Get stripe connected account details
    payment.get('/connectedAccount', checkApiHeaders, jwtVerifyToken, (req, res) => {
        paymentController.connectedAccountDetails(req, res);
    });

  



export { payment };