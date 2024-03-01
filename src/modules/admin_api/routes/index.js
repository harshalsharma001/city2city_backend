import { Router } from "express";
import { master } from "../masterData/routes";
import { adminAuth } from "../auth/routes";
import { category } from "../category/routes";

const adminApiRoutes = new Router();
adminApiRoutes.use("/", master);
adminApiRoutes.use("/", adminAuth);
adminApiRoutes.use("/", category);

export { adminApiRoutes };