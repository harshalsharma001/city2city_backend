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

// Admin category api related classes 
container.register({
  categoryController: asClass(require('./modules/admin_api/category/controllers/categoryController')).singleton(),
  categoryService: asClass(require('./modules/admin_api/category/services/categoryService')).singleton(),
  categoryModel: asClass(require('./modules/admin_api/category/models/categoryModel')).singleton()
});

// Admin category api related classes 
container.register({
  couponController: asClass(require('./modules/admin_api/coupon/controllers/couponController')).singleton(),
  couponService: asClass(require('./modules/admin_api/coupon/services/couponService')).singleton(),
  couponModel: asClass(require('./modules/admin_api/coupon/models/couponModel')).singleton()
});

// Admin customer api related classes 
container.register({
  customerController: asClass(require('./modules/admin_api/customer/controllers/customerController')).singleton(),
  customerService: asClass(require('./modules/admin_api/customer/services/customerService')).singleton(),
  customerModel: asClass(require('./modules/admin_api/customer/models/customerModel')).singleton()
});

// Admin driver api related classes 
container.register({
  driverController: asClass(require('./modules/admin_api/driver/controllers/driverController')).singleton(),
  driverService: asClass(require('./modules/admin_api/driver/services/driverService')).singleton(),
  driverModel: asClass(require('./modules/admin_api/driver/models/driverModel')).singleton()
});

// B2bEnquiry api related classes 
container.register({
  b2bEnquiryController: asClass(require('./modules/admin_api/b2b_enquiry/controllers/b2bEnquiryController')).singleton(),
  b2bEnquiryService: asClass(require('./modules/admin_api/b2b_enquiry/services/b2bEnquiryService')).singleton(),
  b2bEnquiryModel: asClass(require('./modules/admin_api/b2b_enquiry/models/b2bEnquiryModel')).singleton()
});

// tutorial api related classes 
container.register({
  tutorialController: asClass(require('./modules/admin_api/tutorial/controllers/tutorialController')).singleton(),
  tutorialService: asClass(require('./modules/admin_api/tutorial/services/tutorialService')).singleton(),
  tutorialModel: asClass(require('./modules/admin_api/tutorial/models/tutorialModel')).singleton()
});

// Setting api related classes 
container.register({
  settingController: asClass(require('./modules/admin_api/setting/controllers/settingController')).singleton(),
  settingService: asClass(require('./modules/admin_api/setting/services/settingService')).singleton(),
  settingModel: asClass(require('./modules/admin_api/setting/models/settingModel')).singleton()
});

// support api related classes 
container.register({
  supportController: asClass(require('./modules/admin_api/support/controllers/supportController')).singleton(),
  supportService: asClass(require('./modules/admin_api/support/services/supportService')).singleton(),
  supportModel: asClass(require('./modules/admin_api/support/models/supportModel')).singleton()
});

// profile api related classes 
container.register({
  adminProfileController: asClass(require('./modules/admin_api/profile/controllers/profileController')).singleton(),
  adminProfileService: asClass(require('./modules/admin_api/profile/services/profileService')).singleton(),
  adminProfileModel: asClass(require('./modules/admin_api/profile/models/profileModel')).singleton(),
  adminCustomerProfileService: asClass(require('./modules/admin_api/customer/services/adminCustomerProfileService')).singleton(),
});

// Job api related classes 
container.register({
  jobAdminController: asClass(require('./modules/admin_api/job/controllers/jobController')).singleton(),
  jobAdminService: asClass(require('./modules/admin_api/job/services/jobService')).singleton(),
  jobAdminModel: asClass(require('./modules/admin_api/job/models/jobModel')).singleton()
});

// Notification api related classes 
container.register({
  adminNotificationController: asClass(require('./modules/admin_api/notification/controllers/notificationController')).singleton(),
  notificationController: asClass(require('./modules/admin_api/notification/controllers/notificationController')).singleton(),
  notificationService: asClass(require('./modules/admin_api/notification/services/notificationService')).singleton(),
  // notificationModel: asClass(require('./modules/admin_api/notification/models/notificationModel')).singleton()
});

// customer master api related classes 


// master data module related classes
container.register({
  masterApiController: asClass(require('./modules/customer_api/v1/master_data/controllers/masterApiControler')).singleton(),

  masterApiModel: asClass(require('./modules/customer_api/v1/master_data/models/masterApiModel')).singleton()
});

// home data module related classes
container.register({
  homeApiController: asClass(require('./modules/customer_api/v1/home/controllers/homeApiController')).singleton(),
  homeApiService: asClass(require('./modules/customer_api/v1/home/services/homeApiService')).singleton(),
  homeApiModel: asClass(require('./modules/customer_api/v1/home/models/homeApiModel')).singleton()
});

// auth data module related classes
container.register({
  authApiController: asClass(require('./modules/customer_api/v1/auth_data/controllers/authApiController')).singleton(),
  authApiService: asClass(require('./modules/customer_api/v1/auth_data/services/authApiService')).singleton(),
  authApiModel: asClass(require('./modules/customer_api/v1/auth_data/models/authApiModel')).singleton()
});


// job data module related classes
container.register({
  jobApiController: asClass(require('./modules/customer_api/v1/job_data/controllers/jobApiController')).singleton(),
  jobApiService: asClass(require('./modules/customer_api/v1/job_data/services/jobApiService')).singleton(),
  jobApiModel: asClass(require('./modules/customer_api/v1/job_data/models/jobApiModel')).singleton(),
  paymentApiController: asClass(require('./modules/customer_api/v1/job_data/controllers/paymentApiController')).singleton(),
  paymentApiService: asClass(require('./modules/customer_api/v1/job_data/services/paymentApiService')).singleton(),
  paymentApiModel: asClass(require('./modules/customer_api/v1/job_data/models/paymentApiModel')).singleton()
});


// profile data module related classes
container.register({
  customerProfileController: asClass(require('./modules/customer_api/v1/profile/controllers/profileController')).singleton(),
  customerProfileService: asClass(require('./modules/customer_api/v1/profile/services/customerProfileService')).singleton(),
  customerProfileModel: asClass(require('./modules/customer_api/v1/profile/models/profileModel')).singleton()
});

// Notification api related classes 
container.register({
  customerNotificationController: asClass(require('./modules/customer_api/v1/notification/controllers/notificationController')).singleton()
});

// Driver master api related classes 

//driver side auth data module related classes
container.register({
  driverAuthApiController: asClass(require('./modules/driver_api/v1/driver_auth_data/controllers/driverAuthApiController')).singleton(),
  driverAuthApiService: asClass(require('./modules/driver_api/v1/driver_auth_data/services/driverAuthApiService')).singleton(),
  driverAuthApiModel: asClass(require('./modules/driver_api/v1/driver_auth_data/models/authApiModel')).singleton()
});

//Driver  master data module related classes
container.register({
  driverMasterApiController: asClass(require('./modules/driver_api/v1/master_data/controllers/masterApiController').default).singleton(),
});

// driver profile module related classes
container.register({
  profileController: asClass(require('./modules/driver_api/v1/driver_profile/controllers/profileController')).singleton(),
  driverProfileService: asClass(require('./modules/driver_api/v1/driver_profile/services/driverProfileService')).singleton(),
  profileModel: asClass(require('./modules/driver_api/v1/driver_profile/models/profileModel')).singleton()
});

// driver job module related classes
container.register({
  jobController: asClass(require('./modules/driver_api/v1/job_data/controllers/jobController')).singleton(),
  jobService: asClass(require('./modules/driver_api/v1/job_data/services/jobService')).singleton(),
  jobModel: asClass(require('./modules/driver_api/v1/job_data/models/jobModel')).singleton()
});

// driver cron module related classes
container.register({
  cronController: asClass(require('./modules/driver_api/v1/crons/controllers/cronController')).singleton(),
  cronService: asClass(require('./modules/driver_api/v1/crons/services/cronService')).singleton(),
  cronModel: asClass(require('./modules/driver_api/v1/crons/models/cronModel')).singleton()
});


// driver payment module related classes
container.register({
  paymentController: asClass(require('./modules/driver_api/v1/driver_payment/controllers/paymentController')).singleton(),
  paymentService: asClass(require('./modules/driver_api/v1/driver_payment/services/paymentService')).singleton(),
  PaymentModel: asClass(require('./modules/driver_api/v1/driver_payment/models/paymentModel')).singleton()
});

// Notification api related classes 
container.register({
  driverNotificationController: asClass(require('./modules/driver_api/v1/notification/controllers/notificationController')).singleton()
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
  StripeLib: asClass(require('~/libraries/StripeLib')).singleton(),
  Twilio: asClass(require('~/libraries/Twilio')).singleton(),
  VehicleInfoLib: asClass(require('~/libraries/VehicleInfoLib')).singleton(),
  commonHelpers: asValue(require("~/helpers/commonHelpers").default),
  verifyAccess: asValue(require("~/middlewares/verifyAccess")),
  commonConstants: asValue(require('./constants/commonConstants').default),
  folderConstants: asValue(require('./constants/folderConstants').default),
  tableConstants: asValue(require('./constants/tableConstants').default),
  BaseModel: asClass(require('~/models/BaseModel').default), // add base model 
  masterApiCommonService: asClass(require('~/services/v1/masterApiService').default), // add masterApiCommonService
  deleteUserService: asClass(require('~/services/v1/deleteUserService').default), // deleteUserService 
  logoutUserService: asClass(require('~/services/v1/logoutUserService').default), // logoutUserService 
  phoneVerifyService: asClass(require('~/services/v1/phoneVerifyService').default), // phoneVerifyService 
  profileService: asClass(require('~/services/v1/profileService').default), // profileService
  notificationService: asClass(require('~/services/v1/notificationService').default), // notificationService
  userLocationService: asClass(require('~/services/v1/userLocationService').default), // userLocationService
  commonJobService: asClass(require('~/services/v1/commonJobService').default), // add jobService
  driverPaymentService: asClass(require('~/services/v1/driverPaymentService').default), // add DriverPaymentService
  commonJobModel: asClass(require('~/models/commonJobModel').default), // add jobModel

});

// response handler file
container.register({
  responseHandler: asClass(require('~/middlewares/responseHandler')).singleton()
});


// Make the container available for other parts of your application
module.exports = container;