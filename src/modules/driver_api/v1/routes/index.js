import { Router } from "express";
import { master } from "../master_data/routes";
import { driverAuth } from "../driver_auth_data/routes";
import { profile } from "../driver_profile/routes";


const driverV1ApiRoutes = new Router();

driverV1ApiRoutes.use('/v1', master)
driverV1ApiRoutes.use('/v1', driverAuth)
driverV1ApiRoutes.use('/v1', profile)

export { driverV1ApiRoutes };