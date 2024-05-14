import { Router } from "express";
import { addCategoryValidator } from "../validators/addCategoryValidator";

// create object for category controller routes
const category = new Router();

// Import the container
const container = require('~/dependency'),
    categoryController = container.resolve("categoryController"),
    checkApiHeaders = container.resolve("checkApiHeaders"),
    jwtVerifyToken = container.resolve("jwtVerifyToken"),
    verifyAccess = container.resolve("verifyAccess");

// Create routes for category list service method in categoryController
category.get("/category-list", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { categoryController.categoryList(req, res, next); });

// Create routes for add category service method in categoryController
category.post("/add-category", checkApiHeaders, jwtVerifyToken, verifyAccess, addCategoryValidator, (req, res, next) => { categoryController.addCategory(req, res, next); });

// Create routes for delete category service method in categoryController
category.delete("/delete-category/:category_id", checkApiHeaders, jwtVerifyToken, verifyAccess, (req, res, next) => { categoryController.deleteCategory(req, res, next); });

export { category };