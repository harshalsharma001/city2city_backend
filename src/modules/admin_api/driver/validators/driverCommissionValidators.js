import validateSchema from '~/utils/validate'

// Create schema for commission validation
const schema = {
    type: 'object',
    properties: {
        commission: {
            type: "number",
            minimum: 0,  // Allows 0 and above
            errorMessage: {
                type: 'The commission field must be a number',
                minimum: 'The commission must be 0 or greater'
            }
        }
    },
    required: ["commission"],  // Commission is required
    additionalProperties: false // Disallow extra fields
}

// Middleware function to validate commission
export const driverCommissionValidators = function (req, res, next) {
    const isValid = validateSchema(req, schema);
    if (!isValid.status) {
        return res.status(isValid.status_code).json(isValid.error);
    }
    next();
}
