import validateSchema from '~/utils/validate'

// create schema for request for payout api
const schema = {
    type: "object",
    properties: {
        payment_release: {
            enum: ["request_payment", "release_payment"],
            errorMessage: {
                enum: "Status must be equal to one of the allowed values (request_payment,release_payment)."
            }
        }
    },

    required: ["payment_release"], //set required paramenter
    additionalProperties: true, //make addition parameter allow in request body by makeing additionalProperties =true 
}


// Request for payout field validation
export const reqForPayoutValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}