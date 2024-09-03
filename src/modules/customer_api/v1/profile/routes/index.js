import { Router } from "express"
import { supportValidator } from "../validators/supportValidator";
import { changeNotiStatusValidator } from "~/validators/v1/changeNotiStatusValidator";
import { updateProfileValidator } from "~/validators/v1/updateProfileValidator"
import { changePasswordValidator } from "~/validators/v1/changePasswordValidator"
import { userLocationValidator } from "~/validators/v1/userLocationValidator"

// create object for profile controller routes
const profile = new Router();

// Import the container
const container = require('~/dependency'),
profileController = container.resolve("customerProfileController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    verifyAccess = container.resolve("verifyAccess"),
    jwtVerifyToken = container.resolve("jwtVerifyToken");

// Create routes for save support  method in profileController
profile.post("/support", checkApiHeaders, jwtVerifyToken, verifyAccess, supportValidator, (req, res, next) => { profileController.saveSupportData(req, res, next); });

// Create routes for change notification status service method in profileController
profile.put("/change-notifiaction-status", checkApiHeaders, jwtVerifyToken, verifyAccess, changeNotiStatusValidator, (req, res, next) => { profileController.changeNotificationStatus(req, res, next); });

/**
 * Create route for delete account
 */
profile.delete('/delete-account', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.deleteAccount(req, res, next); });

/**
 * Create route for logout account
 */
profile.put('/logout-account', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.logoutAccount(req, res, next); });

/**
 * Create route for update profile
*/
profile.put('/profile', checkApiHeaders, jwtVerifyToken, verifyAccess, updateProfileValidator, (req, res, next) => { profileController.updateProfile(req, res, next); });

/**
 * Create route for get profile
*/
profile.get('/profile', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.getProfile(req, res, next); });

/**
 * Create route for change password
*/
profile.put('/change-password', checkApiHeaders, jwtVerifyToken, verifyAccess, changePasswordValidator, (req, res, next) => { profileController.changePassword(req, res, next); });

/**
 * Create route for save location data
*/
profile.post('/location', checkApiHeaders, jwtVerifyToken, verifyAccess, userLocationValidator, (req, res, next) => { profileController.saveLocationData(req, res, next); });

/**
 * Create route to get support category list
*/
profile.get('/support-category-list', checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { profileController.supportCategoryList(req, res, next); });


export { profile };