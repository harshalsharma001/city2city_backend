import validateSchema from '~/utils/validate'

// create schema for change driver documents status id
const schema = {
    type: 'object',
    properties: {
        doc_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The doc id field must be a string',
                minLength: "Doc id should have minimum 5 characters.",
                maxLength: "Doc id may have maximum 10 characters."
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

    required: ["doc_id", "status"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

// Change driver documents status field validation
export const changeDriverDocStatusValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}