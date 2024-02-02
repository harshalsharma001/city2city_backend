var generator = require('generate-password');
const { v4: uuidv4 } = require('uuid');
import Hashids from "hashids";
import responseCodeConstant from "~/constants/responseCodeConstant";
import JwtAuthSecurity from "~/libraries/JwtAuthSecurity";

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
async function getLoginResponse(userData) {
    let tokenData;
    // encrypt the user id
    const encryptUserId = encrypt(userData.user_id),
        encryptCompanyId = encrypt(userData.company_id);

    let response = {
        'company_name': userData.company_name,
        'user_name': userData.user_name,
        'email': userData.email,
        'dial_code': userData.company_dial_code,
        'phone_number': userData.company_phone,
        'address': userData.address,
        'user_type': userData.user_type
    };

    tokenData = {
        "user_id": encryptUserId,
        "company_id": encryptCompanyId,
        "device_id": userData.device_id,
        'user_type': userData.user_type
    };

    // genrate access token using jwt token liabrary
    response.token = await JwtAuthSecurityObj.generateJwtToken(tokenData);
    return response;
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

const commonHelpers = {
    getOtp,
    encrypt,
    decrypt,
    getLoginResponse,
    generateUniqueID,
    getResponseCode,
    getRandomPassword
}

export default commonHelpers