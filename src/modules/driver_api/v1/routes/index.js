import { Router } from "express";
import { master } from "../master_data/routes";
import { driverAuth } from "../driver_auth_data/routes";
import { schedule } from "../schedule/routes";
import { price } from "../price_setting/routes";
import { driverService } from "../driver_services/routes";
import { driverRadius } from "../driver_radius/routes";


const driverV1ApiRoutes = new Router();

driverV1ApiRoutes.use('/v1', master)
driverV1ApiRoutes.use('/v1', driverAuth)
driverV1ApiRoutes.use('/v1', schedule)
driverV1ApiRoutes.use('/v1', price)
driverV1ApiRoutes.use('/v1', driverService)
driverV1ApiRoutes.use('/v1', driverRadius)

export { driverV1ApiRoutes };