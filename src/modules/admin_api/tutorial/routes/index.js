import { Router } from "express";
import { tutorialValidator } from "../validators/tutorialValidator";

// create object for tutorial controller routes
const tutorial = new Router();

// Import the container
const container = require('~/dependency'),
    tutorialController = container.resolve("tutorialController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");

// Create routes for tutorial list service method in tutorialController
tutorial.get("/fetch-tutorial", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { tutorialController.tutorialList(req, res, next); });

tutorial.post("/update-tutorial", checkApiHeaders, jwtVerifyToken, verifyAccess, tutorialValidator, (req, res, next) => { tutorialController.updateTutorial(req, res, next); });


export { tutorial };