import validateSchema from '~/utils/validate'

// create schema for user id
const schema = {
    type: 'object',
    properties: {
        user_id: {
            type: "string",
            minLength: 5,
            maxLength: 10,
            errorMessage: {
                type: 'The user id field must be a string',
                minLength: "User id should have minimum 5 characters.",
                maxLength: "User id may have maximum 10 characters."
            },
        }
    },

    required: ["user_id"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true **/
}


// User id field validation
export const userIdValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);
    //check if isvalid status false return validation response
    if (!isValid.status) {
        // return response 
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}