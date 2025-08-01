var generator = require('generate-password');
const { v4: uuidv4 } = require('uuid');
import Hashids from "hashids";
import responseCodeConstant from "~/constants/responseCodeConstant";
import JwtAuthSecurity from "~/libraries/JwtAuthSecurity";
import commonConstants from '~/constants/commonConstants';
import DateTimeUtil from "../utils/DateTimeUtil";
import BaseModel from "../models/BaseModel";
import tableConstants from "../constants/tableConstants";
import FirebaseLib from "~/libraries/FirebaseLib";

const FirebaseLibObj = new FirebaseLib()
const JwtAuthSecurityObj = new JwtAuthSecurity()
const DateTimeUtilObj = new DateTimeUtil()
const baseModelObj = new BaseModel()

// Creating hashids object with hash length of 6
const hashidObj = new Hashids("", 6),
    util = require('util')
// Get a encrypted string.



    
const encrypt = function (text) {
    return hashidObj.encode(text);
}

// Get a decrypted string.
const decrypt = function (text) {
    const output = hashidObj.decode(text);
    return output.length === 0 ? 0 : output[0]
};

// get random number between 1000 to 9999
const getOtp = function () {

    // set minimum and maximum range
    const range = { min: 1000, max: 9999 },
        delta = range.max - range.min;

    // get random number using math function
    var randomNumber = Math.round(range.min + Math.random() * delta);

    return randomNumber;
}

/**
 * 
 * @param {*} userData 
 * @returns login response
 */
async function getLoginResponse(userData, userType = "") {

    let tokenData, encryptUserId, user_role;

    // encrypt the user id
    if (userType == commonConstants.USER_TYPE.ADMIN) {
        encryptUserId = encrypt(userData.id);
        user_role = userType;
    } else {
        encryptUserId = encrypt(userData.user_id);
        user_role = userData.user_role
    }

    tokenData = {
        "user_id": encryptUserId,
        "device_id": userData.device_id,
        "user_role": user_role

    };

    userData.id = encryptUserId;

    delete userData.password;
    delete userData.pin_number;
    delete userData.user_id;

    // genrate access token using jwt token liabrary
    userData.token = await JwtAuthSecurityObj.generateJwtToken(tokenData);
    return userData;
}
// Generate a unique ID
function generateUniqueID() {
    const randomUUID = uuidv4();
    return randomUUID;
}

// get response code
function getResponseCode(key) {
    return responseCodeConstant[key];
}

 // prepare payout response message
async function preparePayoutServiceResponse(responseData){
    let responseMessage = '';
    if (responseData) {
        switch (responseData.code) {
            case responseCodeConstant.PAYOUT_NOT_ENABLED:
                responseMessage = 'Payout not enabled.';
                break;

            case responseCodeConstant.PAYOUT_UPDATION_FAILED:
                responseMessage = 'Payout updation falied.';
                break;

            case responseCodeConstant.INTERNAL_SERVER_ERROR:
                responseMessage = 'Internal server error.';
                break;

            default:
                responseMessage = 'Payout status updated successfully.';
                break;
        }
    }
    return responseMessage;
}



async function prepareResponse(statusCode, messageCode, response) {

    const responseObj = !response ? {} : response

    return {
        'status_code': statusCode,
        'code': getResponseCode(messageCode),
        'response': responseObj
    }
}

// get random string according to requird length
const getRandomString = function (strLength, charSet) {
    var result = [];

    strLength = strLength || 5;
    charSet = charSet || 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    while (strLength--) { // (note, fixed typo)
        result.push(charSet.charAt(Math.floor(Math.random() * charSet.length)));
    }

    return result.join('');
}

// Generate random password.
function getRandomPassword() {
    return generator.generate({
        length: 8,
        numbers: true,
        uppercase: true,
        lowercase: true,
        symbols: "#$%^&*@~!!",
        strict: true,
    });
}

// Check json fromat
async function isValidJson(jsonData) {

    try {
        JSON.parse(jsonData)
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Create function for set notification.
  @param {} notificationData 
  @param {} sendPushNotification 
 */
const setNotification = async (notificationData, sendPushNotification = true, notificationType = false, notifyId) => {

    try {

        const currentTime = await DateTimeUtilObj.getCurrentTimeObjForDB(),
            whereUserId = {
                "id": notificationData.sender_id
            };
        var notificationId;
        if (notificationType == false) {

            // insert into users_notification insertData
            const insertData = {
                "sender_id": notificationData.sender_id,
                "receiver_id": notificationData.receiver_id,
                "sender_type": notificationData.sender_type,
                "receiver_type": notificationData.receiver_type,
                "type": notificationData.type,
                "type_id": notificationData.type_id,
                "title": notificationData.title,
                "action": notificationData.action,
                "description": notificationData.description,
                "is_read": notificationData.is_read ? notificationData.is_read : commonConstants.NOTIFICATION_TYPE.UNREAD,
                "created_at": currentTime
            };

            let receiverId = insertData.receiver_id;
            if (notifyId == true) {
                // notifyId == true;
                delete insertData.receiver_id;
                const insertNotification = await baseModelObj.createObj(insertData, tableConstants.C2C_NOTIFICATIONS);

                notificationId = insertNotification[0];
                insertData.receiver_id = receiverId
            }
            else {
                const insertNotification = await baseModelObj.createObj(insertData, tableConstants.C2C_NOTIFICATIONS);
                notificationId = insertNotification[0];
            }

        }

        //To send notification
        if (sendPushNotification) {

            let type_id_encrypted = (notificationData.type_id) ? commonHelpers.encrypt(notificationData.type_id) : null;
            notificationData.description = notificationData.description.replace(/<\/?[^>]+(>|$)/g, "").replace(/"/g, "")
            const notificationPayload = {
                "title": notificationData.title,
                "description": notificationData.description,
                "body": notificationData.description,
                "action": notificationData.action,
                "type_id": type_id_encrypted,
                "type": notificationData.type,
                "notification_id": commonHelpers.encrypt(notificationId)
            },
                whereUserId = {
                    "id": notificationData.receiver_id
                };

            if (notificationData.receiver_type == commonConstants.NOTIFICATION_USER_TYPE.ADMIN) {
                // fetch receiver detail receiver_info device_token, notification_enabled
                var receiver_info = await baseModelObj.fetchObj(whereUserId, tableConstants.C2C_ADMIN);

                var device_token = receiver_info[0].device_token,
                    notification_enabled = commonConstants.NOTIFICATION_ENABLED;
            } else {
                // fetch receiver detail receiver_info device_token, notification_enabled
                var receiver_info = await baseModelObj.fetchObj(whereUserId, tableConstants.C2C_USERS);
                var receiver_device_info = await baseModelObj.fetchObj({ 'user_id': notificationData.receiver_id }, tableConstants.C2C_USER_DEVICES);

                var device_token = receiver_device_info[0].device_token,
                    notification_enabled = receiver_info[0].notification_enable;
            }

            if (notification_enabled == commonConstants.NOTIFICATION_ENABLED && device_token != null && device_token != "") {
                let responseData = await FirebaseLibObj.sendNotification(device_token, notificationPayload);

            } else {
                return notificationId;
            }

        } else {
            return notificationId;
        }
    } catch (error) {
        return error;
    }
}

/**
 * Generate a random numeric string based on the current time
 * @param {number} length - Desired length of the output numeric string
 * @param {string} [prefix=""] - Optional prefix to add to the beginning of the string
 * @returns {string} A random numeric string derived from the current time
 */
async function generateRandomNumericStringFromTime(length, prefix = "") {
    // Get the current time in milliseconds
    const currentTime = new Date().getTime();

    // Convert the current time to a string
    let timeString = currentTime.toString();
    timeString = timeString.split('').sort(() => Math.random() - 0.5).join('');

    while (timeString.length < length) {
        timeString += Math.floor(Math.random() * 10).toString();
    }
    let uniqueId = prefix + timeString.slice(0, length - prefix.length);

    const uniqueIdCheck = await baseModelObj.fetchObjWithSingleRecord({ 'unique_id': uniqueId }, ['id'], tableConstants.C2C_USERS);
    if (uniqueIdCheck) {
        await generateRandomNumericStringFromTime(length, prefix);
    } else {
        return await uniqueId;
    }

   
}




const commonHelpers = {
    getOtp,
    encrypt,
    decrypt,
    getLoginResponse,
    generateUniqueID,
    getResponseCode,
    getRandomPassword,
    prepareResponse,
    isValidJson,
    getRandomString,
    setNotification,
    generateRandomNumericStringFromTime,
    preparePayoutServiceResponse
    
}

export default commonHelpers