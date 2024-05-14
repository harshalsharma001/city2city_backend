updateProfileValidator

import validateSchema from '~/utils/validate'

// create schema for request Add/update category api
const schema = {
    type: 'object',
    properties: {
        full_name: {
            type: "string",
            minLength: 3,
            maxLength: 50,
            errorMessage: {
                type: "The full name field must be a string",
                minLength: "full name should have minimum 3 characters.",
                maxLength: "full name may have maximum 50 characters."
            }
        }
    },

    required: [ "full_name"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// Add/update category data field validation
export const updateProfileValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}

