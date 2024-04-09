import validateSchema from '~/utils/validate'

/// create schema for update job amount
const schema = {
    type: 'object',
    properties: {
        amount: {
            type: "number",
            // maximum: 1000000, // Maximum value allowed for the amount (adjust as needed)
            errorMessage: {
                type: 'The amount field must be a number',
            },
        }
    },

    required: ["amount"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}

// update amount for job field validation
export const updateAmountValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}