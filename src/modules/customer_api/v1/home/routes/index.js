import { Router } from "express";

// create object for home controller routes
const home = new Router();

// Import the container
const container = require('~/dependency'),
    homeApiController = container.resolve("homeApiController"),
    checkApiHeaders = container.resolve("checkApiHeaders");

/*
* create routes for home data list method in homeApiController
*/
home.get("/rating-list", checkApiHeaders, (req, res, next) => { homeApiController.ratingList(req, res, next); });

export { home };