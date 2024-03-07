import validateSchema from '~/utils/validate'

// create schema for request changeStatus api
const schema = {
    type: "object",
    properties: {
        request_status: {
            enum: ["accept", "reject_driver"], 
            errorMessage: {
                enum: "Status must be equal to one of the allowed values (accept,reject_driver)."
            }
        }
    },

    required: ["request_status"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// changeStatus field validation
export const changeJobReqStatusValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}