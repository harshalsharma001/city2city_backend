import validateSchema from '~/utils/validate'

// create schema for change driver service status id
const schema = {
    type: 'object',
    properties: {
        id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The id field must be a string',
                minLength: "Id should have minimum 5 characters.",
                maxLength: "Id may have maximum 10 characters."
            },
        },
        status: {
            type: "string",
            enum: ["rejected", "approved"],
            errorMessage: {
                type: 'The status field must be a string',
                enum: 'Status must be rejected or approved'
            },
        },
    },

    required: ["id", "status"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

// Change driver service status field validation
export const changeDriverServiceStatusValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}