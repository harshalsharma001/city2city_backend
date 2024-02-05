import { Router } from "express";
import { master } from "../master_data/routes";

const customerV1ApiRoutes = new Router();

customerV1ApiRoutes.use('/v1', master)

export { customerV1ApiRoutes };