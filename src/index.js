import express from "express";
var http = require('http');
import bodyParser from "body-parser";
import { notFound } from "./middlewares/errorHandler";
import Path from "path";
import logger from "~/utils/logger";
const fileUpload = require("express-fileupload");
import swaggerUI from "swagger-ui-express";
import { adminApiRoutes } from "./modules/admin_api/routes";
import { customerV1ApiRoutes } from "./modules/customer_api/v1/routes";
import { driverV1ApiRoutes } from "./modules/driver_api/v1/routes";
import { cronRun } from "~/cron";

const swaggerDefination = require('~/api-doc/_build/main_doc.json');
const cors = require('cors');
const helpers = require('./helpers/helper');

var dotenv = require('dotenv').config();
const app = express(),
    APP_PORT = process.env.PORT || process.env.APP_PORT,
    APP_HOST = process.env.APP_HOST;
app.set("port", APP_PORT);
app.set("host", APP_HOST);
helpers(app);
// set the view engine to ejs
app.set('view engine', 'ejs');
app.use(fileUpload());
app.use('/api-doc', swaggerUI.serve, swaggerUI.setup(swaggerDefination));


//parse application/json
// app.use(bodyParser.json());



app.use('/inventory', express.static('uploads/inventory'));
app.use('/profile/signature', express.static('uploads/profile/signature'));
// set path for public folder
app.use(express.static(Path.join(__dirname, 'public')));

app.use(express.json({ verify: (req, res, buf) => {
    
    if (req.originalUrl.startsWith('/driver-api/v1/webhook')) {
        
        req.rawBody = buf.toString();
    }
} }));

// parse application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: false }));

//To allow multiple domain

var allowedDomains = process.env.CORS_ALLOW_DOMAIN;
allowedDomains = allowedDomains.split(',');
app.use(
    cors({
        origin: allowedDomains,
        credentials: true
    })
)

/**
 * router managment for different modules
 */
app.use("/customer-api", customerV1ApiRoutes);
app.use("/driver-api", driverV1ApiRoutes);
app.use("/admin", adminApiRoutes);

// const bcrypt = require('bcryptjs');

// const plainPassword = 'Admin@123';
// const hashedPassword = bcrypt.hashSync(plainPassword, 10);

// console.log('Hashed password:', hashedPassword);

/*set error middleware*/
app.use(notFound); //return default error message not found

cronRun();

global.errorObj = { "status_code": 500, "message": "Internal server error" };
if (process.env.NODE_ENV !== 'test') {
    app.listen(app.get("port"), () => {
        console.log(`Server listing at http://${app.get("host")}:${app.get("port")}`)
    })
}

process.on('uncaughtException', ex => {
    console.log("uncaughtException", ex);
    logger.error("uncaughtException: ", ex.message)
    process.exit(1);
})

process.on('unhandledRejection', reason => {
    logger.error("unhandledRejection: " + reason)
    process.exit(1);
})



export default app;