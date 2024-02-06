import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';

// create schema for App signup api
const schema = {
    type: 'object',
    properties: {
        first_name: {
            type: "string",
            minLength: 1,
            maxLength: 50,
            errorMessage: {
                type: 'The name field must be a string',
                minLength: 'Must have required property first_name',
                maxLength: 'Name may have maximum 50 characters.'
            },
        },

        last_name: {
            type: "string",
            minLength: 1,
            maxLength: 50,
            errorMessage: {
                type: 'The name field must be a string',
                minLength: 'Must have required property last_name',
                maxLength: 'Name may have maximum 50 characters.'
            },
        },
        email: {
            type: "string",
            minLength: 5,
            maxLength: 100,
            format: "email",
            errorMessage: {
                type: 'The email field must be a string',
                minLength: 'Email should have minimum 5 characters.',
                maxLength: 'Email may have maximum 100 characters.',
                format: 'Invalid email format.'
            },
        },
        password: {
            type: "string",
            minLength: 6,
            maxLength: 12,
            pattern: "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[#$%^&*@])",
            errorMessage: {
                type: 'The password field must be a string.',
                minLength: 'Password should have minimum 6 characters.',
                maxLength: 'Password should be a maximum of 12 characters.',
                pattern: 'Password must contain at least one uppercase, lowercase, number, and a special character.'
            },
        },
        cnf_password: {
            const: {
                "$data": "1/password"
            },
            type: "string",
            minLength: 6,
            maxLength: 12,
            pattern: "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[#$%^&*@])",
            errorMessage: {
                const: 'The password does not match with the confirmed password.',
                type: 'The confirm password field must be a string.',
                minLength: 'Password should have minimum 6 characters.',
                maxLength: 'Confirm password  should be a maximum of 12 characters.',
                pattern: 'Password must contain at least one uppercase, lowercase, number, and a special character.'
            },
        },
        dial_code: {
            type: "string",
            minLength: 1,
            maxLength: 4,
            errorMessage: {
                type: 'The dial code field must be a string',
                minLength: 'Must have required property dial code',
                maxLength: 'dial code may have maximum 4 characters.'
            },
        },
        phone_country_code: {
            type: "string",
            minLength: 1,
            maxLength: 4,
            errorMessage: {
                type: 'The phone country code field must be a string',
                minLength: 'Must have required property phone country code',
                maxLength: 'phone country code may have maximum 4 characters.'
            },
        },
        phone_num: {
            type: "string",
            minLength: 5,
            maxLength: 15,
            errorMessage: {
                type: 'The phone number field must be a string',
                minLength: 'Phone number should have minimum 5 characters.',
                maxLength: 'Phone number may have maximum 15 characters.'
            },
        },
    },

    required: ["first_name","last_name", "email", "cnf_password", "password", "dial_code", "phone_country_code", "phone_num"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// App signup field validation 
export const authApiValidator = function (req, res, next) {


    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    req.body.d_scanner_json = JSON.stringify(req.body.d_scanner_json)

    next();
}