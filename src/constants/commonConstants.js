/**
 * Common Constants
 *
 * @package
 * @subpackage             Common Constants
 * @category               Constants
 * @ShortDescription       This is responsible for common constants
 */

const commonConstants = {
  STORAGE_PATH: "./uploads/",
  UPLOAD_PATH: "uploads/",
  DB_DATE_FORMAT: "YYYY-MM-DD HH:mm:ss", // Used in dateTime library
  EMAIL_TEMPLATE_URL: process.env.EMAIL_TEMPLATES || "./src/emails/", // Dynamic email templates path
  PASSWORD_SALT_ROUNDS: 10, // Ensure secure handling
  LIST_LIMIT: 10,
  SIGNUP_TYPE: {
    NORMAL: "normal",
    SOCIAL: "social",
  },
  REPLY_TYPE: {
    SUPPORT: "support",
    ENQUIRY: "enquiry",
  },

  USER_TYPE: {
    CUSTOMER: "customer",
    DRIVER: "driver",
    ADMIN: "admin",
    YES: 1,
    NO: 2,
  },

  CATEGORY_TYPES_ID: {
    FURNITUREOTHER: 1,
    HOME_REMOVAL: 2,
    B2B: 3,
  },

  CATEGORY_TYPE: {
    FURNITUREANDOTHER: "Furniture & Other Items",
    HOME_REMOVAL: "Home Removal",
    B2B: "Business to Business",
  },

  PARENTID: 0,
  DELETED_ACCOUNT: "deleted_account",
  ACTIVE_ACCOUNT: "active",
  STATUS: {
    NO: 0,
    YES: 1,
    NOT_DELETED: 0,
    DELETED: 1,
    LOGGED_IN: 1,
    UNBLOCK: 0,
    BLOCKED: 1,
    ACTIVE: 1,
    INACTIVE: 0,
  },
  ORDER_STATUS: {
    CREATED: 0,
    SUBMITTED: 1,
  },
  DEVICE_TYPE: {
    ANDROID: "android",
    IOS: "ios",
    WEBSITE: "web",
  },
  USERPLACEHOLDER: {
    FILE_UPLOAD_PATH: "user_placeholder",
  },

  VEHICLE: {
    MAX_ALLOW_SIZE: 5242880, // 10MB
    ALLOW_EXTENSIONS: [".jpg", ".jpeg", ".png", ".webp"],
    FILE_UPLOAD_PATH: "vehicle",
  },
  ADMIN_CONSTANT: {
    MAX_ALLOW_SIZE: 5242880, // 10MB
    ALLOW_EXTENSIONS: [".jpg", ".jpeg", ".png", ".webp"],
    FILE_UPLOAD_PATH: "admin",
  },

  DOCUMENTS_TYPE: {
    DRIVING_LINCENCE: "driving_lincence",
    GOODS_IN_TRANSIT_INSURANCE: "goods_in_transit_insurance",
    HIRE_REWARD_INSURANCE: "hire_reward_insurance",
    PUBLIC_LIABILITY_INSURANCE: "public_liability_insurance",
  },

  VEHICLE_TYPE: {
    FILE_UPLOAD_PATH: "vehicle_type",
  },

  DOCUMENTS: {
    MAX_ALLOW_SIZE: 5242880, // 10MB
    ALLOW_EXTENSIONS: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
    FILE_UPLOAD_PATH: "documents",
    ALLOW_FILES: [
      "driving_lincence",
      "goods_in_transit_insurance",
      "hire_reward_insurance",
      "public_liability_insurance",
    ],
    STATUS: {
      PENDING: "pending",
      APPROVED: "approved",
      REJECTED: "rejected",
    },
  },

  UPLOAD: {
    MAX_LIMIT: 5,
  },

  SOCIAL_TYPE: {
    GOOGLE: "google",
    FACEBOOK: "facebook",
    APPLE: "ios",
  },

  DRIVER_TYPE: {
    DRIVER_HELPER: "driver_helper",
    DRIVER_2_HELPER: "driver_2_helper",
    NO_HELP_REQUIRED: "no_help_required",
    DRIVER_ASSISTANCE: "driver_assistance",
  },
  HELPER_TYPE: {
    DRIVER_HELPER_COUNT: 2,
    DRIVER_2_HELPER_COUNT: 3,
    NO_HELP_REQUIRED_COUNT: 1,
    DRIVER_ASSISTANCE_COUNT: 1,
  },
  PER_HOUR_VALUE: 60,

  PRICE_TYPE: {
    MILES_BEFORE_RUNNING_MILEAGE: "miles_before_running_mileage",
    ARRVIVAL_RUNNING_MILLEAGE: "arrvival_running_milleage",
    MILLEAGE: "milleage",
    STOPPAGE: "stoppage",
    STAIR_CHARGE: "stair_charge",
    PACKING_PRICE: "packing_price",
    Out_Of_HOURS: "out_of_hours_charge",
  },
  DRIVER_SERVICE_STATUS: {
    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
  },

  FETCH_TYPE: {
    COUNT: 1,
    LIST: 0,
  },

  MASTER_DATA_TYPE: {
    COLOURS: "colours",
    FLOORS: "floors",
    HEPLERS: "helpers",
    DEMENSION_UNIT: "dimension_units",
    WEIGHT_UNITS: "weight_units",
    PROPERTY_TYPES: "property_types",
  },

  DRIVER_AVAILABILITY: {
    ALLOW_ENTRIES: 2,
  },
  CATEGORY: {
    ICONS: {
      FILE_UPLOAD_PATH: "icons",
    },
    STATUS: {
      ACTIVE: 1,
      INACTIVE: 0,
    },
  },
  COUPON: {
    DISCOUNT_TYPE_PERCENT: 2,
    EDIT_COUPON: 2,
    ADD_COUPON: 1,
    COUPON_DATA_LIMIT: 20,
    STATUS: {
      ACTIVE: 1,
      INACTIVE: 0,
    },
    IS_VISIBLE: {
      VISIBLE: 1,
      INVISIBLE: 0,
    },
    CATEGORY: {
      WELCOME: "welcome",
    },
  },
  ADMIN: {
    LIST_LIMIT: 20,
  },
  JOB: {
    REQUEST_STATUS: {
      PENDING: "pending",
      ACCEPT: "accept",
      REJECT_DRIVER: "reject_driver",
      REJECT_CUSTOMER: "reject_customer",
    },
    JOB_STATUS: {
      PENDING: "pending",
      INPROGRESS: "inprogress",
      COMPLETE: "complete",
      CANCEL_DRIVER: "cancel_driver",
      CANCLE_CUSTOMER: "cancel_customer",
      CANCLE_BY_ADMIN: "cancel_by_admin",
    },
    PAYMENT_STATUS: {
      PENDING: "pending",
      COMPLETE: "complete",
      REFUNDED: "refunded",
      REQUEST_PAYMENT: "request_payment",
      RELEASE_PAYMENT: "release_payment",
    },
  },
  USER_PROFILE: {
    MAX_ALLOW_SIZE: 5242880, // 10MB
    ALLOW_EXTENSIONS: [".jpg", ".jpeg", ".gif", ".png", ".webp"],
    FILE_UPLOAD_PATH: "profile",
  },
  MASTER_DATA_KEY: ["colours", "property_types", "B2B", "floors"],
  VEHICLE_TYPE: {
    FILE_UPLOAD_PATH: "vehicle_type",
  },
  JOB_LIST_TYPE: {
    PENDING: "pending",
    CURRENT: "current",
    ALL: "all",
  },
  DEFAULT_REDIUS: 300,
  DEFAULT_RADIUS_FOR_DRIVER: 30,
  TIME_FRAME: 30,

  JOB_DIRECT_STATUS: {
    DIRECT: 1,
    INDIRECT: 0,
  },

  MINUTES: 60,

  PAYMENT_MODE: {
    STRIPE: 1,
    PAYPAL: 2,
  },
  PAYMENT_STATUS_SUCCEEDED: "succeeded",
  JOB_TRACK_ACTION: {
    START: "start",
    PICKUP: "pickup",
    ONTHEWAY: "on-the-way",
    REACHED: "reached",
    DELIVERED: "delivered",
    STOP: "stop",
  },

  STOP_TYPE: {
    REACHED: "reached",
    RESUME: "resume",
  },

  JOB_TRACK: {
    MAX_ALLOW_SIZE: 5242880, // 10MB
    ALLOW_EXTENSIONS: [".jpg", ".jpeg", ".gif", ".png", ".webp"],
    IMAGE_LIMIT: 5,
    FILE_UPLOAD_PATH: "job_track",
  },

  CURRENCY: {
    CODE: "GBP",
    SYMBOL: "£",
  },

  PAYMENT_INTENT_STATUS: "succeeded",

  NOTIFICATION_ENABLED: 1,
  NOTIFICATION_DISABLE: 0,

  CURRENCY: {
    CODE: "GBP",
    SYMBOL: "£",
  },

  PAYMENT_INTENT_STATUS: "succeeded",

  NOTIFICATION_ENABLED: 1,
  NOTIFICATION_DISABLE: 0,

  NOTIFICATION_USER_TYPE: {
    ADMIN: 0,
    DRIVER: 1,
    CUSTOMER: 2,
    TYPE_ALL: 3,
    BROADCAST: 3,
  },
  NOTIFICATION_TYPE: {
    JOB: 1,
    USER: 2,
    BROADCAST: 3,
    VEHICLE: 4,
    PAYMENT: 5,
    OTHER: 6,
    ACTION_BROADCAST: "broadcast_notification",
    READ: 1,
    UNREAD: 0,
    DOCUMENT:7
  },
  COUPON_TYPE_FLAT: 1,
  COUPON_TYPE_PERCENT: 2,
  COMMISSION: "commission",
  PAGE: "page",
  LIFT_TIME: "lift_time",
  VIDEO_SIZE: 104857600,
  TUTORIAL_PATH: "tutorial_videos",
  VIDEO_EXTENTIONS: [
    ".mp4",
    ".avi",
    ".mov",
    ".wmv",
    ".mkv",
    ".flv",
    ".m4v",
    ".mpg",
    ".mpeg",
    ".3gp",
    ".webm",
    ".rmvb",
    ".ogg",
    ".vob",
    ".m2ts",
    ".mts",
    ".divx",
  ],
  MAX_VIDEO_LIMIT: 3,
  MINIMUM_VIDEO_LIMIT: 2,
  JOB_HISTORY_TYPE: {
    CANCELJOB: "cancel-job",
    PRICE_UPDATE: "price-update",
  },
  SERVICE_TYPE: {
    CATEGORY: "category",
    NO_HELP_REQUIRED: "no_help_required",
    DRIVER_HELPER: "driver_helper",
    DRIVER_ASSISTANCE: "driver_assistance",
    DRIVER_2_HELPER: "driver_2_helper",
    PACKING: "packing",
  },

  PAYOUT_ENABLE: {
    TRUE: 1,
    FALSE: 0,
  },
  NOTIFICATION_EXPIRE_TIME: 7,

  STATUS_LIST: ["approved", "pending"],

  NOTIFICATION_USER_TYPE: {
    ADMIN: 0,
    DRIVER: 1,
    CUSTOMER: 2,
    TYPE_ALL: 3,
    BROADCAST: 3,
  },
  NOTIFICATION_TYPE: {
    JOB: 1,
    USER: 2,
    BROADCAST: 3,
    VEHICLE: 4,
    PAYMENT: 5,
    OTHER: 6,
    ACTION_BROADCAST: "broadcast_notification",
    READ: 1,
    UNREAD: 0,
    DOCUMENT:7
  },
  COUPON_TYPE_FLAT: 1,
  COUPON_TYPE_PERCENT: 2,
  COMMISSION: "commission",
  PAGE: "page",
  LIFT_TIME: "lift_time",
  VIDEO_SIZE: 104857600,
  TUTORIAL_PATH: "tutorial_videos",
  VIDEO_EXTENTIONS: [
    ".mp4",
    ".avi",
    ".mov",
    ".wmv",
    ".mkv",
    ".flv",
    ".m4v",
    ".mpg",
    ".mpeg",
    ".3gp",
    ".webm",
    ".rmvb",
    ".ogg",
    ".vob",
    ".m2ts",
    ".mts",
    ".divx",
  ],
  MAX_VIDEO_LIMIT: 3,
  MINIMUM_VIDEO_LIMIT: 2,
  JOB_HISTORY_TYPE: {
    CANCELJOB: "cancel-job",
    PRICE_UPDATE: "price-update",
  },
  SERVICE_TYPE: {
    CATEGORY: "category",
    NO_HELP_REQUIRED: "no_help_required",
    DRIVER_HELPER: "driver_helper",
    DRIVER_ASSISTANCE: "driver_assistance",
    DRIVER_2_HELPER: "driver_2_helper",
    PACKING: "packing",
  },
};

export default commonConstants;
