import validateSchema from '~/utils/validate'

// create schema for request customer id
const schema = {
    type: 'object',
    properties: {
        customer_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The Customer id field must be a string',
                minLength: "Customer id should have minimum 5 characters.",
                maxLength: "Customer id may have maximum 10 characters."
            },
        }
    },

    required: ["customer_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// Customer id field validation
export const customerIdValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}

