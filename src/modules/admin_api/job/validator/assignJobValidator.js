import validateSchema from '~/utils/validate'

/// create schema for assing job to driver id
const schema = {
    type: 'object',
    properties: {
        driver_id: {
            type: "string",
            minLength: 5,
            maxLength: 100,
            errorMessage: {
                type: 'The driver id field must be a string',
                minLength: "Driver id should have minimum 5 characters.",
                maxLength: "Driver id may have maximum 100 characters."
            },
        }
    },

    required: ["driver_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

// changeStatus field validation
export const assignJobValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}