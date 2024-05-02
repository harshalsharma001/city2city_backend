import { Router } from "express";
import { master } from "../master_data/routes";
import { auth } from "../auth_data/routes";
import { job } from "../job_data/routes";
import { profile } from "../profile/routes";
import { home } from "../home/routes";
import { notification } from "../notification/routes";

const customerV1ApiRoutes = new Router();

customerV1ApiRoutes.use('/v1', master)
customerV1ApiRoutes.use('/v1', auth)
customerV1ApiRoutes.use('/v1', job)
customerV1ApiRoutes.use('/v1', profile)
customerV1ApiRoutes.use('/v1', home)
customerV1ApiRoutes.use('/v1', notification)


export { customerV1ApiRoutes };