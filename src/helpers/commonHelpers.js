var generator = require('generate-password');
const { v4: uuidv4 } = require('uuid');
import Hashids from "hashids";
import responseCodeConstant from "~/constants/responseCodeConstant";
import JwtAuthSecurity from "~/libraries/JwtAuthSecurity";
import commonConstants from '~/constants/commonConstants';


const JwtAuthSecurityObj = new JwtAuthSecurity()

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
    if( userType == commonConstants.USER_TYPE.ADMIN) {
         encryptUserId = encrypt(userData.id);
         user_role = userType;
    }else{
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



async function prepareResponse(statusCode, messageCode, response) {

    const responseObj = !response ? {} : response

    return {
        'status_code': statusCode,
        'code': getResponseCode(messageCode),
        'response': responseObj
    }
}

// get random string according to requird length
const getRandomString = function(strLength, charSet) {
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
        symbols: "#$%^&*@!",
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
    getRandomString
}

export default commonHelpers