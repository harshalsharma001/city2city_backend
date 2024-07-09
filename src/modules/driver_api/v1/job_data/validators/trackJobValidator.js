import validateSchema from '~/utils/validate'

// create schema for req for track job api
const schema = {
    type: "object",
    properties: {
        action: {
            enum: ["start", "pickup", "on-the-way", "stop", "reached", "delivered"],
            errorMessage: {
                enum: "Action must be equal to one of the allowed values (start,pickup,on-the-way,stop,reached,delivered)."
            }
        },
        job_id: {
            type: "string",
            errorMessage: {
                type: 'The job id field must be a string',
            },

        }
    },

    required: ["action", "job_id"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// Track job field validation
export const trackJobValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}