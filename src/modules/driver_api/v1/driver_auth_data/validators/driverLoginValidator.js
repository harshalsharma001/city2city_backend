import validateSchema from '~/utils/validate'
import commonConstants from '~/constants/commonConstants';


/** Create schema for request Login api (common field)*/
const loginCommon = {
    type: 'object',
    properties: {
        social_type: {
            type: "string",
            enum:["normal", "social"],
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: 'The signup type field must be a string',
                minLength: 'Signup type should have minimum 2 characters',
                maxLength: 'Signup type may have maximum 50 characters.'
            },
        }
    },

    required: ["signup_type"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

/** Validation for normal login */
const loginNormal = {
    type: "object",
    properties: {
        email: {
            type: "string",
            format: "email",
            errorMessage: {
                format: 'Invalid email format.'
            },
        },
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
        }
    },
    required: ["email", "password"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

/** Validation for socialLogin */
const loginSocial = {
    type: 'object',
    properties: {
        social_id: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The social id field must be a string',
                minLength: 'Social id should have minimum 2 characters.',
                maxLength: 'Social id may have maximum 50 characters.'
            },
        },

    },

    required: ["social_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}


/** Login field validation */
export const driverLoginValidator = function (req, res, next) {

    const isValid = validateSchema(req, loginCommon);
    
    /** Check if isvalid status false return validation response */
    if (!isValid.status) {
        /**  Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    if(req.body.signup_type === commonConstants.SIGNUP_TYPE.SOCIAL){
        
        const isValid = validateSchema(req, loginSocial);
        if (!isValid.status) {
            /**  Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }


    }else{
        const isValid = validateSchema(req, loginNormal);
        if (!isValid.status) {
            /**  Return response */
            return res.status(isValid.status_code).json(isValid.error);
        }
    }
    next();
}