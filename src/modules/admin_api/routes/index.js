import { Router } from "express";
import { master } from "../masterData/routes";
import { adminAuth } from "../auth/routes";
import { category } from "../category/routes";
import { customer } from "../customer/routes";
import { driver } from "../driver/routes";
import { b2bEnquiry } from "../b2b_enquiry/routes";

const adminApiRoutes = new Router();
adminApiRoutes.use("/", master);
adminApiRoutes.use("/", adminAuth);
adminApiRoutes.use("/", category);
adminApiRoutes.use("/", customer);
adminApiRoutes.use("/", driver);
adminApiRoutes.use("/", b2bEnquiry);

export { adminApiRoutes };