import validateSchema from '~/utils/validate'

// create schema for request Guest customer
const schema = {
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
            minLength: 2,
            maxLength: 5,
            errorMessage: {
                type: 'The dial code field must be a string',
                minLength: 'Dial code should have minimum 2 digits',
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

    required: ["first_name", "last_name", "email", "dial_code", "phone_country_code", "phone_num"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


//Guest Customer field validation
export const guestCustomerValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}