import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';
import commonConstants from '~/constants/commonConstants';


// common signup validation
const signupCommon = {
    type: 'object',
    properties: {
        signup_type: {
            type: "string",
            enum: ["normal", "social"],
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The signup type field must be a string',
                minLength: 'Signup type should have minimum 2 characters',
                maxLength: 'Signup type may have maximum 50 characters.'
            },
        }
    },

    required: ["signup_type"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// validation for normal signup
const noramlSignup = {
    type: 'object',
    properties: {

        first_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The first name field must be a string',
                minLength: 'First name should have minimum 2 characters.',
                maxLength: 'First name may have maximum 50 characters.'
            },
        },

        last_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The last name field must be a string',
                minLength: 'Last name should have minimum 2 characters.',
                maxLength: 'Last name may have maximum 50 characters.'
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
        dial_code: {
            type: "string",
            minLength: 1,
            maxLength: 5,
            errorMessage: {
                type: 'The dial code field must be a string',
                minLength: 'Dial code should have minimum 1 digits',
                maxLength: 'Dial code may have maximum 5 digits.'
            },
        },
        phone_country_code: {
            type: "string",
            minLength: 2,
            maxLength: 4,
            errorMessage: {
                type: 'The phone country code field must be a string',
                minLength: 'Phone country code should have minimum 2 characters',
                maxLength: 'Phone country code may have maximum 4 characters.'
            },
        },
        phone_num: {
            type: "string",
            minLength: 5,
            maxLength: 15,
            errorMessage: {
                type: 'The phone number field must be a string',
                minLength: 'Phone number should have minimum 5 digits.',
                maxLength: 'Phone number may have maximum 15 digits.'
            },
        },
    },

    required: ["first_name", "last_name", "email", "dial_code", "phone_country_code", "phone_num"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// validation for nonguest normal signup
const nonGuestSignup = {
    type: 'object',
    properties: {

        password: {
            type: "string",
            minLength: 6,
            maxLength: 12,
            pattern: "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[#$%^&*@~!])",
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
            pattern: "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[#$%^&*@~!])",
            errorMessage: {
                const: 'The password does not match with the confirmed password.',
                type: 'The confirm password field must be a string.',
                minLength: 'Password should have minimum 6 characters.',
                maxLength: 'Confirm password  should be a maximum of 12 characters.',
                pattern: 'Password must contain at least one uppercase, lowercase, number, and a special character.'
            },
        }
    },

    required: ["password", "cnf_password"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// validation for socialSignup
const socialSignup = {
    type: 'object',
    properties: {
        first_name: {
            type: "string",
            minLength: 1,
            maxLength: 50,
            errorMessage: {
                type: 'The first name field must be a string',
                minLength: 'First name should have minimum 1 characters.',
                maxLength: 'First name may have maximum 50 characters.'
            },
        },

        last_name: {
            type: "string",
            maxLength: 50,
            errorMessage: {
                type: 'The last name field must be a string',
                maxLength: 'Last name may have maximum 50 characters.'
            },
        },
        social_id: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The social id field must be a string',
                minLength: 'Social id should have minimum 2 characters.',
                maxLength: 'Social id may have maximum 50 characters.'
            },
        },

        social_type: {
            type: "string",
            minLength: 2,
            enum: ["google", "facebook", "apple"],
            maxLength: 50,
            errorMessage: {
                type: 'The social type field must be a string',
                minLength: 'Social type should have minimum 2 characters.',
                maxLength: 'Social type may have maximum 50 characters.'
            },
        },

    },

    required: ["social_id", "social_type", "first_name"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by making additionalProperties =true 
}


// Customer signup field validation 
export const signupValidator = function (req, res, next) {

    const isValid = validateSchema(req, signupCommon);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    if (!req.body.is_guest_user && req.body.signup_type === commonConstants.SIGNUP_TYPE.NORMAL) {

        const isValid = validateSchema(req, nonGuestSignup);
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    }

    if (req.body.signup_type === commonConstants.SIGNUP_TYPE.SOCIAL) {

        const isValid = validateSchema(req, socialSignup);
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    } else {
        const isValid = validateSchema(req, noramlSignup);
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }
    }
    next();
}