import validateSchema from '~/utils/validate'

/** Create schema for request opt api */
const schema = {
    type: "object",

    properties: {
        temp_id: {
            type: "string",
            errorMessage: {
                type: 'The source floor id field must be a string',
            },
           
        },

    //    amount :  {
    //         type: "number",
    //         // maximum: 1000000, // Maximum value allowed for the amount (adjust as needed)
    //         errorMessage: {
    //             type: 'The amount field must be a number',
    //         },
    //     }
    },

    required: ["temp_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}


// Update password field validation 
export const saveJobValidation = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    /** Check if isvalid status false return validation response */

    if (!isValid.status) {
        /**  Return response */
        return res.status(isValid.status_code).json(isValid.error);
    }

    next();
}