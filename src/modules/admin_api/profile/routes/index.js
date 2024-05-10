import { Router } from "express";
import { changePasswordValidator } from "../validators/changePasswordValidator";
import { updateProfileValidator } from "../validators/updateProfileValidator";

// create object for profile controller routes
const profile = new Router();

// Import the container
const container = require('~/dependency'),
    profileController = container.resolve("adminProfileController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes to fetch admin profile in profileController
profile.get("/fetch-admin-profile", checkApiHeaders, jwtVerifyToken, (req, res, next) => {  profileController.fetchProfileData(req, res, next); });

// Create routes for update service charge data service method in profileController
profile.patch("/change-password", checkApiHeaders, jwtVerifyToken, changePasswordValidator, (req, res, next) => { profileController.changePassword(req, res, next); });

// Create routes to update rating
profile.post("/update-profile", checkApiHeaders, jwtVerifyToken, updateProfileValidator, (req, res, next) => { profileController.updateProfile(req, res, next); });


export { profile };