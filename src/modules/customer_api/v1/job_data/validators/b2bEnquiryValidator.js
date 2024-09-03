import validateSchema from '~/utils/validate'

/** Create schema for request opt api */
const schema = {
    type: "object",

    properties: {
        category_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The category id field must be a string',
                minLength: "Category id should have minimum 5 characters.",
                maxLength: "Category id may have maximum 10 characters."
            },
        },
        description: {
            type: "string",
            minLength: 2,
            maxLength: 500,
            errorMessage: {
                type: "The description field must be a string",
                minLength: "Description should have minimum 2 characters.",
                maxLength: "Description may have maximum 500 characters."
            }
        },
        full_name: {
            type: "string",
            minLength: 2,
            maxLength: 50,
            errorMessage: {
                type: "The full name field must be a string",
                minLength: "full name should have minimum 2 characters.",
                maxLength: "full name may have maximum 50 characters."
            }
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
            minLength: 2,
            maxLength: 5,
            errorMessage: {
                type: 'The dial code field must be a string',
                minLength: 'Dial code should have minimum 2 digits',
                maxLength: 'Dial code may have maximum 5 digits.'
            },
        },
        country_code: {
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
        company_name: {
            type: "string",
            maxLength: 50,
            errorMessage: {
                type: 'The company name field must be a string',
                maxLength: 'Company name may have maximum 50 digits.'
            },
        },
        estimated_stops: {
            type: "string",
            maxLength: 25,
            errorMessage: {
                type: 'The estimated stops field must be a string',
                maxLength: 'Estimated stops may have maximum 25 digits.'
            },
        },
    },

    required: ["category_id", "description", "full_name", "email", "dial_code", "country_code", "phone_number"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}


// Update password field validation 
export const b2bEnquiryValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /**  Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}