import {Router} from "express"
import { priceSettingValidator } from "../validators/priceSettingValidator";


// create object for priceSetting controller routes
const price = new Router();

// Import the container
const container = require('~/dependency'),
    priceSettingController = container.resolve("priceSettingController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save price setting method in priceSettingController
price.post("/save-price", checkApiHeaders, jwtVerifyToken, priceSettingValidator, (req, res ,next) => {priceSettingController.savePriceData(req, res ,next); });

// Create routes for get price setting method in priceSettingController
price.get("/price-setting-list", checkApiHeaders, jwtVerifyToken, (req, res ,next) => {priceSettingController.priceSettingList(req, res ,next); });

export {price};