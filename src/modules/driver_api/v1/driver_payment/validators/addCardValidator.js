import validateSchema from '~/utils/validate'

/** Validation for add card API */
const schema = {
    type: "object",
    properties: {
        cardToken: {
            type: "string",
            minLength: 2,
            maxLength: 100,
            errorMessage: {
                type: "The card token field must be a string",
                minLength: "Card token should have minimum 2 characters",
                maxLength: "Card token may have maximum 100 characters",
            },
        }
    },
    required: ["cardToken"], /** Set required parameter */
    additionalProperties: false, /** Make addition parameter allow in request body by making additionalProperties =true */
}

// add card field validation 
export const addCardValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (isValid.status == false) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}