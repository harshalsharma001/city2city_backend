import { Router } from "express";
import { master } from "../masterData/routes";
import { adminAuth } from "../auth/routes";
import { category } from "../category/routes";
import { customer } from "../customer/routes";
import { driver } from "../driver/routes";

const adminApiRoutes = new Router();
adminApiRoutes.use("/", master);
adminApiRoutes.use("/", adminAuth);
adminApiRoutes.use("/", category);
adminApiRoutes.use("/", customer);
adminApiRoutes.use("/", driver);

export { adminApiRoutes };