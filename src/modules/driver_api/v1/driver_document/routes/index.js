import { Router } from "express"
import { documentValidator } from "../validators/documentValidator";


// create object for driver document controller routes
const document = new Router();

// Import the container
const container = require('~/dependency'),
    documentController = container.resolve("documentController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save document service method in documentController
document.post("/document", checkApiHeaders, jwtVerifyToken, documentValidator, (req, res, next) => { documentController.saveDocument(req, res, next); });

// Create routes for get driver document method in documentController
document.get("/document", checkApiHeaders, jwtVerifyToken, (req, res, next) => { documentController.getDocumentList(req, res, next); });


export { document };