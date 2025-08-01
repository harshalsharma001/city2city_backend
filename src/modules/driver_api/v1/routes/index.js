import { Router } from "express";
import { master } from "../master_data/routes";
import { driverAuth } from "../driver_auth_data/routes";
import { profile } from "../driver_profile/routes";
import { job } from "../job_data/routes";
import { cron } from "../crons/routes";
import { notification } from "../notification/routes";
import { payment } from "../driver_payment/routes";

const driverV1ApiRoutes = new Router();

driverV1ApiRoutes.use('/v1', master)
driverV1ApiRoutes.use('/v1', driverAuth)
driverV1ApiRoutes.use('/v1', profile)
driverV1ApiRoutes.use('/v1', job)
driverV1ApiRoutes.use('/v1', cron)
driverV1ApiRoutes.use('/v1', notification)
driverV1ApiRoutes.use('/v1', payment)


export { driverV1ApiRoutes };