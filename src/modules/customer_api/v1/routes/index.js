import { Router } from "express";
import { master } from "../master_data/routes";
import { auth } from "../auth_data/routes";

const customerV1ApiRoutes = new Router();

customerV1ApiRoutes.use('/v1', master)
customerV1ApiRoutes.use('/v1', auth)

export { customerV1ApiRoutes };