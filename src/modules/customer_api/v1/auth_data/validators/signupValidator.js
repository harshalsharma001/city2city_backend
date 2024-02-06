import validateSchema from '~/utils/validate'
import commonHelpers from '~/helpers/commonHelpers';
import commonConstants from '~/constants/commonConstants';


// common signup validation
const signupCommon = {
    type: 'object',
    properties: {
        signup_type: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The name field must be a string',
                minLength: 'Must have required property signup_type',
                maxLength: 'Name may have maximum 50 characters.'
            },
        },
        first_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The name field must be a string',
                minLength: 'Must have required property first_name',
                maxLength: 'Name may have maximum 50 characters.'
            },
        },

        last_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The name field must be a string',
                minLength: 'Must have required property last_name',
                maxLength: 'Name may have maximum 50 characters.'
            },
        },
    },

    required: ["signup_type","first_name","last_name"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// validation for normal signup
const noramSignup = {
    type: 'object',
    properties: {
        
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
            minLength: 2,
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

    required: ["email", "cnf_password", "password", "dial_code", "phone_country_code", "phone_num"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}

// validation for socialSignup
const socialSignup = {
    type: 'object',
    properties: {
        social_id: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The name field must be a string',
                minLength: 'Must have required property social_id',
                maxLength: 'Name may have maximum 50 characters.'
            },
        },

        social_type: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The name field must be a string',
                minLength: 'Must have required property social_type',
                maxLength: 'Name may have maximum 50 characters.'
            },
        },
         
    },

    required: ["social_id","social_type"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// App signup field validation 
export const signupValidator = function (req, res, next) {
    console.log('req123', req.body);
    // return false;


    const isValid = validateSchema(req, signupCommon);
    
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }

    if(req.body.signup_type === commonConstants.SIGNUP_TYPE.SOCIAL){
        
        const isValid = validateSchema(req, socialSignup);
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }


    }else{
        const isValid = validateSchema(req, noramSignup);
        if (!isValid.status) {
            // return response 
            return res.status(isValid.status_code).json(isValid.error);
        }

  
    }


    next();
}