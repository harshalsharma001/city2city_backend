import validateSchema from '~/utils/validate'

// create schema for request changeNotiStatus api
const schema = {
    type: "object",
    properties: {
        status: {
            enum: ["0", "1"], // 1:yes, 2:no	
            errorMessage: {
                enum: "Status must be equal to one of the allowed values (0,1)."
            }
        }
    },

    required: ["status"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// changeStatus field validation
export const changeNotiStatusValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);

    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}