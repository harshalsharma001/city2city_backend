import { Router } from "express";
import { master } from "../masterData/routes";

const adminApiRoutes = new Router();
adminApiRoutes.use("/", master);

export { adminApiRoutes };