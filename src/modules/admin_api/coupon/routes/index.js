import { Router } from "express";
import { couponValidator } from "../validators/couponValidator";
import { couponStatusValidator } from "../validators/couponStatusValidator";

// create object for coupon controller routes
const coupon = new Router();

// Import the container
const container = require('~/dependency'),
    couponController = container.resolve("couponController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for coupon list service method in couponController
coupon.get("/coupon-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { couponController.couponList(req, res, next); });

// Create routes for add coupon service method in couponController
coupon.post("/add-coupon", checkApiHeaders, jwtVerifyToken, verifyAccess, couponValidator, (req, res, next) => { couponController.addCoupon(req, res, next); });

// Create routes for delete coupon service method in couponController
coupon.delete("/delete-coupon", checkApiHeaders, jwtVerifyToken, verifyAccess, couponStatusValidator, (req, res, next) => { couponController.deleteCoupon(req, res, next); });

// Create routes for delete coupon service method in couponController
coupon.patch("/change-coupon-status", checkApiHeaders, jwtVerifyToken, verifyAccess, couponStatusValidator, (req, res, next) => { couponController.changeCouponStatus(req, res, next); });

export { coupon };