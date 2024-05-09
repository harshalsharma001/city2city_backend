import { Router } from "express";
import { master } from "../masterData/routes";
import { adminAuth } from "../auth/routes";
import { category } from "../category/routes";
import { customer } from "../customer/routes";
import { driver } from "../driver/routes";
import { b2bEnquiry } from "../b2b_enquiry/routes";
import { setting } from "../setting/routes";
import { job } from "../job/routes";
import { coupon } from "../coupon/routes";
import { tutorial } from "../tutorial/routes";
import { notification } from "../notification/routes";
import { support } from "../support/routes";

const adminApiRoutes = new Router();
adminApiRoutes.use("/", master);
adminApiRoutes.use("/", adminAuth);
adminApiRoutes.use("/", category);
adminApiRoutes.use("/", customer);
adminApiRoutes.use("/", driver);
adminApiRoutes.use("/", b2bEnquiry);
adminApiRoutes.use("/", setting);
adminApiRoutes.use("/", job);
adminApiRoutes.use("/", coupon);
adminApiRoutes.use("/", tutorial);
adminApiRoutes.use("/", notification);
adminApiRoutes.use("/", support)

export { adminApiRoutes };