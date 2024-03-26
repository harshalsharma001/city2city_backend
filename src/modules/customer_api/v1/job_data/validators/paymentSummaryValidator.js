import validateSchema from '~/utils/validate'

// create schema for request changeNotiStatus api
const schema = {
    type: "object",
    properties: {
        payment_type: {
            enum: ["1", "2"], // 1:stripe, 2:paypal	
            errorMessage: {
                enum: "Payment type must be equal to one of the allowed values (1, 2)."
            }
        },
        temp_id: {
            type: "string",
            errorMessage: {
                type: 'The source floor id field must be a string',
            },
           
        }
    },

    required: ["payment_type", "temp_id"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// changeStatus field validation
export const paymentSummaryValidator = function(req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}