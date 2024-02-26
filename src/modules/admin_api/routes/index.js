import { Router } from "express";
import { master } from "../masterData/routes";
import { adminAuth } from "../auth/routes";

const adminApiRoutes = new Router();
adminApiRoutes.use("/", master);
adminApiRoutes.use("/", adminAuth);

export { adminApiRoutes };