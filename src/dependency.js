require('dotenv').config();
const { createContainer, asClass, asValue, asFunction } = require('awilix');
var container = createContainer();

// master data module related classes
container.register({
  masterDataController: asClass(require('./modules/admin_api/masterData/controllers/masterDataController')).singleton(),
  masterDataService: asClass(require('./modules/admin_api/masterData/services/masterDataService')).singleton(),
  masterDataModel: asClass(require('./modules/admin_api/masterData/models/masterDataModel')).singleton()
});

// admin api related classes 
container.register({
  authController: asClass(require('./modules/admin_api/auth/controllers/authController')).singleton(),
  authService: asClass(require('./modules/admin_api/auth/services/authService')).singleton(),
  authModel: asClass(require('./modules/admin_api/auth/models/authModel')).singleton()
});

// cutomer master api related classes 


// master data module related classes
container.register({
  masterApiController: asClass(require('./modules/customer_api/v1/master_data/controllers/masterApiControler')).singleton(),
  masterApiService: asClass(require('./modules/customer_api/v1/master_data/services/masterApiService')).singleton(),
  masterApiModel: asClass(require('./modules/customer_api/v1/master_data/models/masterApiModel')).singleton()
});



// auth data module related classes
container.register({
  authApiController: asClass(require('./modules/customer_api/v1/auth_data/controllers/authApiController')).singleton(),
  authApiService: asClass(require('./modules/customer_api/v1/auth_data/services/authApiService')).singleton(),
  authApiModel: asClass(require('./modules/customer_api/v1/auth_data/models/authApiModel')).singleton()
});


// auth data module related classes
container.register({
  jobApiController: asClass(require('./modules/customer_api/v1/job_data/controllers/jobApiController')).singleton(),
  jobApiService: asClass(require('./modules/customer_api/v1/job_data/services/jobApiService')).singleton(),
});

// customer notifictaion module related classes
container.register({
  notificationController: asClass(require('./modules/customer_api/v1/notification/controllers/notificationController')).singleton()
});

// supoort data module related classes
container.register({
  supportController: asClass(require('./modules/customer_api/v1/support/controllers/supportController')).singleton(),
  supportService: asClass(require('./modules/customer_api/v1/support/services/supportService')).singleton(),
  supportModel: asClass(require('./modules/customer_api/v1/support/models/supportModel')).singleton()
});



// Driver master api related classes 


//driver side auth data module related classes
container.register({
  driverAuthApiController: asClass(require('./modules/driver_api/v1/driver_auth_data/controllers/driverAuthApiController')).singleton(),
  driverAuthApiService: asClass(require('./modules/driver_api/v1/driver_auth_data/services/driverAuthApiService')).singleton(),
  driverAuthApiModel: asClass(require('./modules/driver_api/v1/driver_auth_data/models/authApiModel')).singleton()
});

// schedule data module related classes
container.register({
  scheduleController: asClass(require('./modules/driver_api/v1/schedule/controllers/scheduleController')).singleton(),
  scheduleService: asClass(require('./modules/driver_api/v1/schedule/services/scheduleService')).singleton(),
  scheduleModel: asClass(require('./modules/driver_api/v1/schedule/models/scheduleModel')).singleton()
});

// price data module related classes
container.register({
  priceSettingController: asClass(require('./modules/driver_api/v1/price_setting/controllers/priceSettingController')).singleton(),
  priceSettingService: asClass(require('./modules/driver_api/v1/price_setting/services/priceSettingService')).singleton(),
  priceSettingModel: asClass(require('./modules/driver_api/v1/price_setting/models/priceSettingModel')).singleton()
});

// driver service module related classes
container.register({
  driverServiceController: asClass(require('./modules/driver_api/v1/driver_services/controllers/driverServiceController')).singleton(),
  driverService: asClass(require('./modules/driver_api/v1/driver_services/services/driverService')).singleton(),
  driverServiceModel: asClass(require('./modules/driver_api/v1/driver_services/models/driverServiceModel')).singleton()
});

// driver radius module related classes
container.register({
  driverRadiusController: asClass(require('./modules/driver_api/v1/driver_radius/controllers/driverRadiusController')).singleton(),
  driverRadiusService: asClass(require('./modules/driver_api/v1/driver_radius/services/driverRadiusService')).singleton(),
  driverRadiusModel: asClass(require('./modules/driver_api/v1/driver_radius/models/driverRadiusModel')).singleton()
});

// driver vehicle module related classes
container.register({
  vehicleController: asClass(require('./modules/driver_api/v1/driver_vehicles/controllers/vehicleController')).singleton(),
  vehicleService: asClass(require('./modules/driver_api/v1/driver_vehicles/services/vehicleService')).singleton(),
  vehicleModel: asClass(require('./modules/driver_api/v1/driver_vehicles/models/vehicleModel')).singleton()
});

// driver document module related classes
container.register({
  documentController: asClass(require('./modules/driver_api/v1/driver_document/controllers/documentController')).singleton(),
  documentService: asClass(require('./modules/driver_api/v1/driver_document/services/documentService')).singleton(),
  documentModel: asClass(require('./modules/driver_api/v1/driver_document/models/documentModel')).singleton()
});

// driver notifictaion module related classes
container.register({
  notificationController: asClass(require('./modules/driver_api/v1/notification/controllers/notificationController')).singleton()
});

//Driver  master data module related classes
container.register({
  driverMasterApiController: asClass(require('./modules/driver_api/v1/master_data/controllers/masterApiController').default).singleton(),
});


// global files
container.register({
  db: asValue(require("~/config/knexfile")),
  logger: asValue(require("~/utils/logger").default),
  DateTimeUtil: asClass(require('~/utils/DateTimeUtil')).singleton(),
  passwordHash: asValue(require("~/utils/passwordHash").default),
  checkApiHeaders: asValue(require("~/middlewares/checkApiHeaders")),
  jwtVerifyToken: asValue(require("~/middlewares/jwtVerifyToken")),
  JwtAuthSecurity: asClass(require('~/libraries/JwtAuthSecurity')).singleton(),
  Email: asClass(require('~/libraries/Email')).singleton(),
  FileUpload: asClass(require('~/libraries/FileUpload')).singleton(),
  commonHelpers: asValue(require("~/helpers/commonHelpers").default),
  verifyAccess: asValue(require("~/middlewares/verifyAccess")),
  commonConstants: asValue(require('./constants/commonConstants').default),
  folderConstants: asValue(require('./constants/folderConstants').default),
  tableConstants: asValue(require('./constants/tableConstants').default),
  BaseModel: asClass(require('~/models/BaseModel').default), // add base model 
  masterApiCommonService: asClass(require('~/services/v1/masterApiService').default), // add base model 
  deleteUserService: asClass(require('~/services/v1/deleteUserService').default), // add base model 
  logoutUserService: asClass(require('~/services/v1/logoutUserService').default), // add base model 
  profileService: asClass(require('~/services/v1/profileService').default), // add base model 
  notificationService: asClass(require('~/services/v1/notificationService').default), // add base model 
  userLocationService: asClass(require('~/services/v1/userLocationService').default) // add base model 


});

// response handler file
container.register({
  responseHandler: asClass(require('~/middlewares/responseHandler')).singleton()
});


// Make the container available for other parts of your application
module.exports = container;