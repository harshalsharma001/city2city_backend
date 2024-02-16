import validateSchema from '~/utils/validate'

/** Create schema for request opt api */
const schema = {
    type: "object",
    properties: {
        email: {
            type: "string",
            format: "email",
            errorMessage: {
                format: 'Invalid email format.'
            },
        }
    },
    required: ["email"], /** Set required paramenter */
    additionalProperties: true, /** Make addition parameter allow in request body by makeing additionalProperties =true */
}

/** Forgot password field validation */
export const driverForgotPasswordValidator = function (req, res, next) {

    const isValid = validateSchema(req, schema);

    /** Check if isvalid status false return validation response */
    
    if (!isValid.status) {
        /** Return response  */
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}