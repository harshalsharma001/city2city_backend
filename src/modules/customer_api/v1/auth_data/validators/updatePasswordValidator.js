import validateSchema from '~/utils/validate'

// create schema for request update api
const schema = {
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
        },
        code: {
            type: "string",
            minLength: 4,
            maxLength: 4,
            pattern: "^[0-9]*$",
            errorMessage: {
                type: 'code should be string type',
                minLength: 'code must be exactly 4 digits',
                maxLength: 'code must be exactly 4 digits',
                pattern: 'code must contain only numeric characters',
            },
        }
    },
    required: ["email", "password", "cnf_password", "code"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by making additionalProperties =true 
}


// Update password field validation 
export const updatePasswordValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}