import validateSchema from '~/utils/validate'

// create schema for request changeNotiStatus api
const schema = {
    type: "object",
    properties: {
        type: {
            enum: ["pending", "current", "all"], 
            errorMessage: {
                enum: "Type must be equal to one of the allowed values (pending, current, all)."
            }
        }
    },

    required: ["status"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// job list field validation
export const jobListValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}