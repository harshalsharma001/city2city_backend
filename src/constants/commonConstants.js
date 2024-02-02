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
    DB_DATE_FORMAT: "YYYY-MM-DD HH:mm:ss", // Used in dateTime library
    EMAIL_TEMPLATE_URL: process.env.EMAIL_TEMPLATES || "./src/emails/", // Dynamic email templates path
    PASSWORD_SALT_ROUNDS: 10, // Ensure secure handling
    SIGNUP_TYPE: {
        NORMAL: 1,
        SOCIAL: 2,
    },
    USER_TYPE: {
        COMPANY_ADMIN: 1,
        STAFF: 2
    },
    STATUS: {
        INACTIVE: 0,
        ACTIVE: 1,
        NOT_DELETED: 0,
        DELETED: 1,
        LOGGED_IN: 1
    },
    ORDER_STATUS: {
        CREATED: 0,
        SUBMITTED: 1
    },
    DEVICE_TYPE: {
        ANDROID: 'android',
        IOS: 'ios',
        WEBSITE: 'web',
    },
    INVENTORY: {
        MAX_ALLOW_SIZE: 10485760, // 10MB
        ALLOW_EXTENSIONS: [".jpg", ".jpeg", ".gif", ".png", ".webp", ".doc", ".docx", ".pdf", ".odt"],
        FILE_UPLOAD_PATH: "inventory",
        MIN_QUANTITY: 1
    },
    UPLOAD: {
        MAX_LIMIT: 5,
    },
    SOCIAL_TYPE: {
        GOOGLE: 1,
        FACEBOOK: 2,
        APPLE: 3
    },
    
    FETCH_TYPE: {
        COUNT: 1,
        LIST: 0,
    },
};

export default commonConstants;