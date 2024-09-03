import validateSchema from '~/utils/validate'

// create schema for cancel job api
const schema = {
    type: "object",
    properties: {
        reason: {
            type: "string",
            minLength: 5,
            maxLength: 100,
            errorMessage: {
                type: 'The reason field must be a string',
                minLength: "Reason should have minimum 5 characters.",
                maxLength: "Reason may have maximum 100 characters."
            }
        }
    },

    required: ["reason"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// cancel job reason field validation
export const cancelJobValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}