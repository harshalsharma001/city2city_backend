import validateSchema from '~/utils/validate'

/**  Validation for update profile */
const updateProfileSchema = {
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
        phone_number: {
            type: "string",
            minLength: 5,
            maxLength: 15,
            errorMessage: {
                type: 'The phone number field must be a string',
                minLength: 'Phone number should have minimum 5 digits.',
                maxLength: 'Phone number may have maximum 15 digits.'
            },
        },
        country_code: {
            type: "string",
            minLength: 2,
            maxLength: 4,
            errorMessage: {
                type: 'The country code field must be a string',
                minLength: 'Country code should have minimum 2 characters',
                maxLength: 'Country code may have maximum 4 characters.'
            },
        },
        company_name: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            errorMessage: {
                type: 'The company name field must be a string',
                minLength: 'Company name should have minimum 2 characters.',
                maxLength: 'Company name may have maximum 100 characters.'
            },
        },
        location: {
            type: "string",
            minLength: 2,
            errorMessage: {
                type: 'The location field must be a string',
                minLength: 'Location should have minimum 2 characters.',
            }
        },
        latitude: {
            type: "string",
            pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            errorMessage: {
                type: 'The latitude field must be a string',
                pattern: 'Latitude not valid '

            },
        },
        longitude: {
            type: "string",
            pattern: "^([+-])?(?:90(?:\\.0{1,6})?|((?:|[1-8])[0-9])(?:\\.[0-9]{1,9})?)$",
            errorMessage: {
                type: 'The longitude field must be a string',
                pattern: 'Longitude not valid '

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
        }
    },

    required: ["first_name", "last_name", "dial_code", "phone_number", "country_code", "email"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

// update user data field validation
export const updateProfileValidator = function (req, res, next) {

    if (req.body.company_name !== undefined && req.body.company_name.trim() == '') {
        delete req.body.company_name;
    }
    if (req.body.latitude !== undefined && req.body.latitude.trim() == '') {
        delete req.body.latitude;
    }
    if (req.body.longitude !== undefined && req.body.longitude.trim() == '') {
        delete req.body.longitude;
    }
    if (req.body.location !== undefined && req.body.location.trim() == '') {
        delete req.body.location;
    }

    const isValid = validateSchema(req, updateProfileSchema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}
